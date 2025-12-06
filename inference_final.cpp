#define STB_IMAGE_IMPLEMENTATION
#include "stb_image.h"
#include "net.h"
#include <iostream>
#include <string>
#include <cstring>
#include <unistd.h>
#include <sys/socket.h>
#include <netinet/in.h>
#include <sstream>
#include <vector>
#include <algorithm>
#include <cmath>
#include <cstdlib>

std::vector<unsigned char> base64_decode(const std::string& encoded_string) {
    static const std::string base64_chars = 
        "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
        "abcdefghijklmnopqrstuvwxyz"
        "0123456789+/";
    std::vector<unsigned char> ret;
    int i = 0;
    unsigned char char_array_4[4], char_array_3[3];
    for (char c : encoded_string) {
        if (c == '=') break;
        if (isspace(c)) continue;
        size_t pos = base64_chars.find(c);
        if (pos == std::string::npos) continue;
        char_array_4[i++] = pos;
        if (i == 4) {
            char_array_3[0] = (char_array_4[0] << 2) + ((char_array_4[1] & 0x30) >> 4);
            char_array_3[1] = ((char_array_4[1] & 0xf) << 4) + ((char_array_4[2] & 0x3c) >> 2);
            char_array_3[2] = ((char_array_4[2] & 0x3) << 6) + char_array_4[3];
            for (int j = 0; j < 3; j++) ret.push_back(char_array_3[j]);
            i = 0;
        }
    }
    if (i) {
        for (int j = 0; j < i; j++) char_array_4[j] = base64_chars.find(char_array_4[j]);
        char_array_3[0] = (char_array_4[0] << 2) + ((char_array_4[1] & 0x30) >> 4);
        char_array_3[1] = ((char_array_4[1] & 0xf) << 4) + ((char_array_4[2] & 0x3c) >> 2);
        for (int j = 0; j < i - 1; j++) ret.push_back(char_array_3[j]);
    }
    return ret;
}

std::string extract_image_from_json(const std::string& json_str) {
    const char* pattern = "\"image\":\"";
    size_t pos = json_str.find(pattern);
    if (pos == std::string::npos) return "";
    pos += strlen(pattern);
    size_t end_pos = pos;
    while (end_pos < json_str.length()) {
        if (json_str[end_pos] == '\"') {
            if (end_pos > 0 && json_str[end_pos-1] == '\\') {
                end_pos++;
                continue;
            }
            break;
        }
        end_pos++;
    }
    if (end_pos >= json_str.length()) return "";
    return json_str.substr(pos, end_pos - pos);
}

void send_http_response(int client_fd, const std::string& json_data) {
    std::string response = "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nAccess-Control-Allow-Origin: *\r\nContent-Length: " + std::to_string(json_data.length()) + "\r\n\r\n" + json_data;
    send(client_fd, response.c_str(), response.length(), 0);
}

void send_cors_response(int client_fd) {
    std::string response = "HTTP/1.1 200 OK\r\nAccess-Control-Allow-Origin: *\r\nAccess-Control-Allow-Methods: POST, OPTIONS\r\nAccess-Control-Allow-Headers: Content-Type\r\n\r\n";
    send(client_fd, response.c_str(), response.length(), 0);
}

bool g_model_loaded = false;

struct Detection {
    float x, y, width, height, confidence;
};

std::string run_inference_with_image(ncnn::Net& net, const std::string& image_base64) {
    if (g_model_loaded == false) return "{\"success\":false,\"error\":\"Model not loaded\"}";
    try {
        std::vector<unsigned char> image_data = base64_decode(image_base64);
        if (image_data.empty()) return "{\"success\":false,\"error\":\"Base64 decode failed\"}";
        int width, height, channels;
        unsigned char* img_data = stbi_load_from_memory(image_data.data(), image_data.size(), &width, &height, &channels, 3);
        if (img_data == NULL) return "{\"success\":false,\"error\":\"Image decode failed\"}";
        ncnn::Mat in = ncnn::Mat::from_pixels_resize(img_data, ncnn::Mat::PIXEL_RGB, width, height, 640, 640);
        const float mean_vals[3] = {0.f, 0.f, 0.f};
        const float norm_vals[3] = {1/255.f, 1/255.f, 1/255.f};
        in.substract_mean_normalize(mean_vals, norm_vals);
        stbi_image_free(img_data);
        ncnn::Extractor ex = net.create_extractor();
        ex.input("in0", in);
        ncnn::Mat out;
        int ret = ex.extract("out0", out);
        if (ret != 0) return "{\"success\":false,\"error\":\"Inference failed\"}";
        const float* data = (const float*)out.data;
        int num_boxes = (out.w == 5) ? out.h : out.w;
        std::vector<Detection> detections;
        float conf_threshold = 0.5;
        for (int i = 0; i < num_boxes && i < 8400; i++) {
            float cx, cy, w, h, conf;
            if (out.w == 5) {
                cx = data[0 * num_boxes + i];
                cy = data[1 * num_boxes + i];
                w = data[2 * num_boxes + i];
                h = data[3 * num_boxes + i];
                conf = data[4 * num_boxes + i];
            } else {
                cx = data[i * 5 + 0];
                cy = data[i * 5 + 1];
                w = data[i * 5 + 2];
                h = data[i * 5 + 3];
                conf = data[i * 5 + 4];
            }
            if (conf > conf_threshold && conf < 10.0f) {
                Detection det;
                det.x = cx - w / 2.0f;
                det.y = cy - h / 2.0f;
                det.width = w;
                det.height = h;
                det.confidence = conf;
                detections.push_back(det);
            }
        }
        std::ostringstream json;
        json << "{\"success\":true,\"detections\":[";
        for (size_t i = 0; i < detections.size() && i < 10; i++) {
            if (i > 0) json << ",";
            json << "{\"x\":" << (int)detections[i].x << ",\"y\":" << (int)detections[i].y << ",\"width\":" << (int)detections[i].width << ",\"height\":" << (int)detections[i].height << ",\"className\":\"bird\",\"confidence\":" << detections[i].confidence << "}";
        }
        json << "],\"source\":\"Dayu800_SUCCESS\"}";
        return json.str();
    } catch (const std::exception& e) {
        return "{\"success\":false,\"error\":\"Exception\"}";
    }
}

int main() {
    ncnn::Net net;
    net.opt.num_threads = 2;
    if (net.load_param("/data/local/tmp/models/model.ncnn.param") == 0 && net.load_model("/data/local/tmp/models/model.ncnn.bin") == 0) {
        g_model_loaded = true;
    }
    int server_fd = socket(AF_INET, SOCK_STREAM, 0);
    int opt = 1;
    setsockopt(server_fd, SOL_SOCKET, SO_REUSEADDR, &opt, sizeof(opt));
    struct sockaddr_in address;
    address.sin_family = AF_INET;
    address.sin_addr.s_addr = INADDR_ANY;
    address.sin_port = htons(8080);
    bind(server_fd, (struct sockaddr*)&address, sizeof(address));
    listen(server_fd, 3);
    while (true) {
        int client_fd = accept(server_fd, nullptr, nullptr);
        if (client_fd < 0) continue;
        char* buffer = (char*)malloc(10*1024*1024);
        if (buffer == NULL) { close(client_fd); continue; }
        memset(buffer, 0, 10*1024*1024);
        read(client_fd, buffer, 10*1024*1024 - 1);
        if (strstr(buffer, "OPTIONS") != nullptr) {
            send_cors_response(client_fd);
        } else {
            char* body = strstr(buffer, "\r\n\r\n");
            if (body) {
                body += 4;
                std::string image_base64 = extract_image_from_json(std::string(body));
                if (image_base64.empty() == false) {
                    send_http_response(client_fd, run_inference_with_image(net, image_base64));
                } else {
                    send_http_response(client_fd, "{\"success\":false,\"error\":\"No image\"}");
                }
            }
        }
        free(buffer);
        close(client_fd);
    }
    return 0;
}

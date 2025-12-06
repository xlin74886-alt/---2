@echo off
echo === Cleaning up ONNX Runtime source code ===
echo.

cd /d "d:\RISC\entry\src\main\cpp\libs\onnxruntime"

echo Deleting source directories...
for /d %%D in (*) do (
    if not "%%D"=="lib" (
        if not "%%D"=="include" (
            echo   Deleting: %%D
            rd /s /q "%%D" 2>nul
        )
    )
)

echo Deleting source files...
for %%F in (*) do (
    echo   Deleting: %%F
    del /q "%%F" 2>nul
)

echo.
echo === Cleaning up RISC-V tools ===
cd /d "d:\RISC"
if exist "riscv_tools" (
    echo Deleting riscv_tools...
    rd /s /q "riscv_tools" 2>nul
    echo Done!
) else (
    echo riscv_tools not found
)

echo.
echo === Cleanup completed! ===
pause

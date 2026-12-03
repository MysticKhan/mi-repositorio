@echo off
echo ================================
echo SETUP - Copa UNC 2025
echo ================================
echo.

echo [1/3] Aplicando schema de base de datos...
call npx prisma db push --accept-data-loss
if errorlevel 1 goto error

echo.
echo [2/3] Generando Prisma Client...
call npx prisma generate
if errorlevel 1 goto error

echo.
echo [3/3] Cargando datos iniciales...
call npm run db:seed
if errorlevel 1 goto error

echo.
echo ================================
echo SETUP COMPLETADO EXITOSAMENTE
echo ================================
echo.
echo Puedes iniciar el servidor con: npm run dev
echo.
goto end

:error
echo.
echo ================================
echo ERROR EN EL SETUP
echo ================================
pause
exit /b 1

:end
pause
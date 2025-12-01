@echo off
echo ==========================================
echo    Iniciando Copa UNC (Desarrollo)
echo ==========================================

REM Configurar variables de entorno
set DATABASE_URL=mysql://root:1234@localhost:3306/copa_unc
set NEXTAUTH_SECRET=copa-unc-secret-key-2024-super-secret-change-in-production
set NEXTAUTH_URL=http://localhost:3000

echo 1. Verificando dependencias...
if not exist "node_modules\" (
    echo Instalando dependencias por primera vez...
    call npm install
)

echo.
echo 2. Generando Prisma Client...
call npx prisma generate

echo.
echo 3. Iniciando servidor de desarrollo Next.js...
start "Copa UNC - Dev Server" /min cmd /k "set DATABASE_URL=mysql://root:1234@localhost:3306/copa_unc && set NEXTAUTH_SECRET=copa-unc-secret-key-2024-super-secret-change-in-production && npm run dev"

echo.
echo 4. Esperando a que el servidor inicie...
timeout /t 8 >nul

echo.
echo 5. Abriendo navegador en http://localhost:3000...
start http://localhost:3000

echo.
echo ==========================================
echo    Copa UNC iniciada exitosamente
echo ==========================================
echo.
echo  - Sitio publico: http://localhost:3000
echo  - Panel Admin:   http://localhost:3000/admin
echo  - Credenciales:  admin@copaunc.edu.py / admin123
echo.
echo  No cierre la ventana minimizada del servidor.
echo  Presione Ctrl+C en la ventana del servidor para detener.
echo ==========================================
echo.
pause

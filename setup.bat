@echo off
echo ==========================================
echo    Configuracion Inicial - Copa UNC
echo ==========================================

echo.
echo Este script configura la base de datos por primera vez.
echo Asegurate de haber configurado el archivo .env con tus credenciales de PostgreSQL.
echo.
pause

echo.
echo 1. Instalando dependencias...
call npm install

echo.
echo 2. Generando Prisma Client...
call npx prisma generate

echo.
echo 3. Creando tablas en la base de datos...
call npx prisma db push

echo.
echo 4. Poblando base de datos con datos iniciales...
call npx prisma db seed

echo.
echo ==========================================
echo    Configuracion completada exitosamente
echo ==========================================
echo.
echo  Usuario Admin creado:
echo  - Email:    admin@copaunc.edu.py
echo  - Password: admin123
echo.
echo  Datos creados:
echo  - 11 Organizaciones (Facultades, Carreras, Filiales)
echo  - 8 Deportes
echo  - 2 Eventos de ejemplo
echo.
echo  Ejecuta 'start.bat' para iniciar la aplicacion.
echo ==========================================
echo.
pause

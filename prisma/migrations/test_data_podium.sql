-- ================================================================
-- SCRIPT DE DATOS DE PRUEBA PARA PODIOS
-- ================================================================
-- Ejecuta este script completo en tu base de datos MySQL
-- Crea: SystemSettings, IndividualResults de prueba
-- ================================================================
-- 1. CREAR TABLA SystemSettings
-- ================================================================
CREATE TABLE IF NOT EXISTS SystemSettings (
    id VARCHAR(191) PRIMARY KEY DEFAULT 'default',
    showBrackets BOOLEAN NOT NULL DEFAULT FALSE,
    showGeneralPodium BOOLEAN NOT NULL DEFAULT FALSE,
    createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updatedAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;
-- Insertar registro default
INSERT INTO SystemSettings (
        id,
        showBrackets,
        showGeneralPodium,
        createdAt,
        updatedAt
    )
VALUES ('default', FALSE, FALSE, NOW(), NOW()) ON DUPLICATE KEY
UPDATE id = id;
-- ================================================================
-- 2. CREAR RESULTADO INDIVIDUAL DE PRUEBA (Natación Masculino)
-- ================================================================
-- NOTA: Este INSERT usa subconsultas para obtener IDs reales de tu BD
-- Si no tienes un deporte de natación, usa el primer deporte individual disponible
INSERT INTO individual_results (
        id,
        sportId,
        eventName,
        gender,
        goldOrganizationId,
        goldAthleteName,
        silverOrganizationId,
        silverAthleteName,
        bronzeOrganizationId,
        bronzeAthleteName,
        createdAt,
        updatedAt
    )
SELECT CONCAT('test_natacion_male_', UUID_SHORT()),
    (
        SELECT id
        FROM sports
        WHERE type = 'INDIVIDUAL_EVENT'
        LIMIT 1
    ), '100m Libre', 'MALE', (
        SELECT id
        FROM organizations
        ORDER BY totalPoints DESC
        LIMIT 1 OFFSET 0
    ),
    'Juan Pérez García',
    (
        SELECT id
        FROM organizations
        ORDER BY totalPoints DESC
        LIMIT 1 OFFSET 1
    ),
    'Carlos González López',
    (
        SELECT id
        FROM organizations
        ORDER BY totalPoints DESC
        LIMIT 1 OFFSET 2
    ),
    'Luis Martínez Ruiz',
    NOW(),
    NOW()
WHERE NOT EXISTS (
        SELECT 1
        FROM individual_results
        WHERE sportId = (
                SELECT id
                FROM sports
                WHERE type = 'INDIVIDUAL_EVENT'
                LIMIT 1
            )
            AND gender = 'MALE'
    );
-- ================================================================
-- 3. CREAR RESULTADO INDIVIDUAL DE PRUEBA (Natación Femenino)
-- ================================================================
INSERT INTO individual_results (
        id,
        sportId,
        eventName,
        gender,
        goldOrganizationId,
        goldAthleteName,
        silverOrganizationId,
        silverAthleteName,
        bronzeOrganizationId,
        bronzeAthleteName,
        createdAt,
        updatedAt
    )
SELECT CONCAT('test_natacion_female_', UUID_SHORT()),
    (
        SELECT id
        FROM sports
        WHERE type = 'INDIVIDUAL_EVENT'
        LIMIT 1
    ), '100m Libre', 'FEMALE', (
        SELECT id
        FROM organizations
        ORDER BY totalPoints DESC
        LIMIT 1 OFFSET 2
    ),
    'María Rodríguez Silva',
    (
        SELECT id
        FROM organizations
        ORDER BY totalPoints DESC
        LIMIT 1 OFFSET 0
    ),
    'Ana Fernández Díaz',
    (
        SELECT id
        FROM organizations
        ORDER BY totalPoints DESC
        LIMIT 1 OFFSET 1
    ),
    'Laura Sánchez Mora',
    NOW(),
    NOW()
WHERE NOT EXISTS (
        SELECT 1
        FROM individual_results
        WHERE sportId = (
                SELECT id
                FROM sports
                WHERE type = 'INDIVIDUAL_EVENT'
                LIMIT 1
            )
            AND gender = 'FEMALE'
    );
-- ================================================================
-- 4. VERIFICACIÓN
-- ================================================================
-- Verifica que los datos se crearon correctamente
SELECT '=== SYSTEM SETTINGS ===' as info;
SELECT *
FROM SystemSettings;
SELECT '=== INDIVIDUAL RESULTS ===' as info;
SELECT ir.id,
    s.name as deporte,
    ir.gender,
    ir.goldAthleteName,
    og.name as oro,
    ir.silverAthleteName,
    ogs.name as plata,
    ir.bronzeAthleteName,
    ob.name as bronce
FROM individual_results ir
    JOIN sports s ON ir.sportId = s.id
    LEFT JOIN organizations og ON ir.goldOrganizationId = og.id
    LEFT JOIN organizations ogs ON ir.silverOrganizationId = ogs.id
    LEFT JOIN organizations ob ON ir.bronzeOrganizationId = ob.id;
-- ================================================================
-- FIN DEL SCRIPT
-- ================================================================
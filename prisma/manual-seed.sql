-- Crear usuario admin
INSERT INTO users (
        id,
        name,
        email,
        password,
        role,
        createdAt,
        updatedAt
    )
VALUES (
        'admin001',
        'Administrador Copa UNC',
        'admin@copaunc.edu.py',
        '$2a$10$YourHashedPasswordHere',
        -- Esto será reemplazado
        'ADMIN',
        NOW(),
        NOW()
    ) ON DUPLICATE KEY
UPDATE id = id;
-- Organizaciones - Bloque 1: Facultades
INSERT INTO organizations (
        id,
        name,
        shortName,
        type,
        totalPoints,
        createdAt,
        updatedAt
    )
VALUES (
        'org001',
        'Facultad de Ciencias Exactas y Tecnología',
        'FACET',
        'FACULTY',
        0,
        NOW(),
        NOW()
    ),
    (
        'org002',
        'Facultad de Humanidades',
        'Humanidades',
        'FACULTY',
        0,
        NOW(),
        NOW()
    ),
    (
        'org003',
        'Facultad de Medicina',
        'Medicina',
        'FACULTY',
        0,
        NOW(),
        NOW()
    ),
    (
        'org004',
        'Facultad de Ciencias Agrarias',
        'Agrarias',
        'FACULTY',
        0,
        NOW(),
        NOW()
    ),
    (
        'org005',
        'Facultad de Odontología',
        'Odontología',
        'FACULTY',
        0,
        NOW(),
        NOW()
    ) ON DUPLICATE KEY
UPDATE id = id;
-- Organizaciones - Bloque 2: Carreras
INSERT INTO organizations (
        id,
        name,
        shortName,
        type,
        totalPoints,
        createdAt,
        updatedAt
    )
VALUES (
        'org006',
        'Carrera de Contaduría Pública',
        'Contaduría',
        'CAREER',
        0,
        NOW(),
        NOW()
    ),
    (
        'org007',
        'Carrera de Administración',
        'Administración',
        'CAREER',
        0,
        NOW(),
        NOW()
    ),
    (
        'org008',
        'Carrera de Comercio Exterior',
        'Comercial',
        'CAREER',
        0,
        NOW(),
        NOW()
    ),
    (
        'org009',
        'Carrera de Informática',
        'Informática',
        'CAREER',
        0,
        NOW(),
        NOW()
    ) ON DUPLICATE KEY
UPDATE id = id;
-- Organizaciones - Bloque 3: Filiales
INSERT INTO organizations (
        id,
        name,
        shortName,
        type,
        totalPoints,
        createdAt,
        updatedAt
    )
VALUES (
        'org010',
        'Filial Horqueta',
        'Horqueta',
        'BRANCH',
        0,
        NOW(),
        NOW()
    ),
    (
        'org011',
        'Filial Yby Yaú',
        'Yby Yaú',
        'BRANCH',
        0,
        NOW(),
        NOW()
    ) ON DUPLICATE KEY
UPDATE id = id;
-- Deportes de Equipo
INSERT INTO sports (
        id,
        name,
        type,
        icon,
        description,
        createdAt,
        updatedAt
    )
VALUES (
        'sport001',
        'Futsal FIFA',
        'TEAM_MATCH',
        'football',
        'Competencia de Futsal FIFA',
        NOW(),
        NOW()
    ),
    (
        'sport002',
        'Volley',
        'TEAM_MATCH',
        'volleyball',
        'Competencia de Volley',
        NOW(),
        NOW()
    ),
    (
        'sport003',
        'Handball',
        'TEAM_MATCH',
        'handball',
        'Competencia de Handball',
        NOW(),
        NOW()
    ) ON DUPLICATE KEY
UPDATE id = id;
-- Deportes Individuales
INSERT INTO sports (
        id,
        name,
        type,
        icon,
        description,
        createdAt,
        updatedAt
    )
VALUES (
        'sport004',
        'Natación',
        'INDIVIDUAL_EVENT',
        'waves',
        'Competencia de Natación',
        NOW(),
        NOW()
    ),
    (
        'sport005',
        'Ajedrez',
        'INDIVIDUAL_EVENT',
        'chess',
        'Competencia de Ajedrez',
        NOW(),
        NOW()
    ),
    (
        'sport006',
        'Ping Pong',
        'INDIVIDUAL_EVENT',
        'pingpong',
        'Competencia de Ping Pong',
        NOW(),
        NOW()
    ),
    (
        'sport007',
        'Carrera 100 metros',
        'INDIVIDUAL_EVENT',
        'running',
        'Competencia de Carrera 100 metros',
        NOW(),
        NOW()
    ),
    (
        'sport008',
        'Salto Largo',
        'INDIVIDUAL_EVENT',
        'jump',
        'Competencia de Salto Largo',
        NOW(),
        NOW()
    ) ON DUPLICATE KEY
UPDATE id = id;
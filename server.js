const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');
const XLSX = require('xlsx');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Database connection
const db = new sqlite3.Database('./tournament.db', (err) => {
    if (err) {
        console.error('Error opening database:', err);
    } else {
        console.log('✅ Connected to SQLite database');
        initializeDatabase();
    }
});

// Initialize database schema
function initializeDatabase() {
    db.serialize(() => {
        // Create partidas table
        db.run(`
            CREATE TABLE IF NOT EXISTS partidas (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                horario TEXT NOT NULL,
                cupos_totales INTEGER DEFAULT 50,
                cupos_ocupados INTEGER DEFAULT 0,
                fecha TEXT NOT NULL,
                estado TEXT DEFAULT 'abierta'
            )
        `);

        // Create inscripciones table
        db.run(`
            CREATE TABLE IF NOT EXISTS inscripciones (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                partida_id INTEGER NOT NULL,
                nombre_completo TEXT NOT NULL,
                id_freefire TEXT NOT NULL,
                nombre_juego TEXT NOT NULL,
                whatsapp TEXT NOT NULL,
                fecha_inscripcion TEXT NOT NULL,
                FOREIGN KEY (partida_id) REFERENCES partidas(id)
            )
        `);

        // Create admin credentials table
        db.run(`
            CREATE TABLE IF NOT EXISTS admin_config (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                password TEXT NOT NULL
            )
        `);

        // Create tournament configuration table
        db.run(`
            CREATE TABLE IF NOT EXISTS tournament_config (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                fecha_torneo TEXT NOT NULL
            )
        `, () => {
            // Set default tournament date if not exists
            db.get('SELECT COUNT(*) as count FROM tournament_config', (err, row) => {
                if (row && row.count === 0) {
                    const defaultDate = '2026-03-01'; // 1 de marzo de 2026
                    db.run('INSERT INTO tournament_config (id, fecha_torneo) VALUES (1, ?)', [defaultDate]);
                    console.log(`📅 Tournament date set to: ${defaultDate}`);
                    // Create partidas for this date
                    createPartidasForDate(defaultDate);
                } else {
                    // Check if partidas exist for current tournament date
                    db.get('SELECT fecha_torneo FROM tournament_config WHERE id = 1', (err, row) => {
                        if (row) {
                            db.get('SELECT COUNT(*) as count FROM partidas WHERE fecha = ?', [row.fecha_torneo], (err, partidaRow) => {
                                if (partidaRow && partidaRow.count === 0) {
                                    createPartidasForDate(row.fecha_torneo);
                                }
                            });
                        }
                    });
                }
            });
        });

        // Set default admin password if not exists
        db.get('SELECT COUNT(*) as count FROM admin_config', (err, row) => {
            if (row && row.count === 0) {
                db.run('INSERT INTO admin_config (password) VALUES (?)', ['admin123']);
                console.log('⚠️  Default admin password set to: admin123');
            }
        });
    });
}

// Create partidas for a specific date
function createPartidasForDate(fecha) {
    const horarios = ['19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00'];

    const stmt = db.prepare('INSERT INTO partidas (horario, cupos_totales, cupos_ocupados, fecha, estado) VALUES (?, 50, 0, ?, ?)');

    horarios.forEach(horario => {
        stmt.run(horario, fecha, 'abierta');
    });

    stmt.finalize();
    console.log(`✅ Created ${horarios.length} partidas for ${fecha}`);
}

// API Routes

// Get all partidas
app.get('/api/partidas', (req, res) => {
    // Get tournament date from config
    db.get('SELECT fecha_torneo FROM tournament_config WHERE id = 1', (err, config) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        const fechaTorneo = config ? config.fecha_torneo : new Date().toISOString().split('T')[0];

        db.all(`
            SELECT id, horario, cupos_totales, cupos_ocupados, estado, fecha,
                   (cupos_totales - cupos_ocupados) as cupos_disponibles
            FROM partidas 
            WHERE fecha = ?
            ORDER BY horario ASC
        `, [fechaTorneo], (err, rows) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            res.json(rows);
        });
    });
});

// Create new inscription
app.post('/api/inscripcion', (req, res) => {
    const { partida_id, nombre_completo, id_freefire, nombre_juego, whatsapp } = req.body;

    // Validate required fields
    if (!partida_id || !nombre_completo || !id_freefire || !nombre_juego || !whatsapp) {
        return res.status(400).json({ error: 'Todos los campos son requeridos' });
    }

    // Check if partida has available spots
    db.get('SELECT cupos_totales, cupos_ocupados, estado FROM partidas WHERE id = ?',
        [partida_id],
        (err, partida) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            if (!partida) {
                return res.status(404).json({ error: 'Partida no encontrada' });
            }

            if (partida.estado === 'llena' || partida.cupos_ocupados >= partida.cupos_totales) {
                return res.status(400).json({ error: 'La partida está llena' });
            }

            // Insert inscription
            const fecha_inscripcion = new Date().toISOString();

            db.run(`
                INSERT INTO inscripciones 
                (partida_id, nombre_completo, id_freefire, nombre_juego, whatsapp, fecha_inscripcion)
                VALUES (?, ?, ?, ?, ?, ?)
            `, [partida_id, nombre_completo, id_freefire, nombre_juego, whatsapp, fecha_inscripcion],
                function (err) {
                    if (err) {
                        return res.status(500).json({ error: err.message });
                    }

                    // Update cupos
                    const nuevos_cupos = partida.cupos_ocupados + 1;
                    const nuevo_estado = nuevos_cupos >= partida.cupos_totales ? 'llena' : 'abierta';

                    db.run(`
                    UPDATE partidas 
                    SET cupos_ocupados = ?, estado = ? 
                    WHERE id = ?
                `, [nuevos_cupos, nuevo_estado, partida_id], (err) => {
                        if (err) {
                            return res.status(500).json({ error: err.message });
                        }

                        res.json({
                            success: true,
                            message: 'Inscripción exitosa',
                            inscripcion_id: this.lastID,
                            numero_inscripcion: this.lastID
                        });
                    });
                });
        }
    );
});

// Admin login
app.post('/api/admin/login', (req, res) => {
    const { password } = req.body;

    db.get('SELECT password FROM admin_config WHERE id = 1', (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        if (row && row.password === password) {
            res.json({ success: true, token: 'admin-logged-in' });
        } else {
            res.status(401).json({ error: 'Contraseña incorrecta' });
        }
    });
});

// Get all inscriptions (admin only)
app.get('/api/inscripciones', (req, res) => {
    const { partida_id } = req.query;

    let query = `
        SELECT i.*, p.horario, p.fecha
        FROM inscripciones i
        JOIN partidas p ON i.partida_id = p.id
    `;

    const params = [];

    if (partida_id) {
        query += ' WHERE i.partida_id = ?';
        params.push(partida_id);
    }

    query += ' ORDER BY i.fecha_inscripcion DESC';

    db.all(query, params, (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

// Get stats
app.get('/api/stats', (req, res) => {
    // Get tournament date from config
    db.get('SELECT fecha_torneo FROM tournament_config WHERE id = 1', (err, config) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        const fechaTorneo = config ? config.fecha_torneo : new Date().toISOString().split('T')[0];

        db.all(`
            SELECT 
                p.id,
                p.horario,
                p.cupos_totales,
                p.cupos_ocupados,
                (p.cupos_totales - p.cupos_ocupados) as cupos_disponibles,
                COUNT(i.id) as total_inscritos
            FROM partidas p
            LEFT JOIN inscripciones i ON p.id = i.partida_id
            WHERE p.fecha = ?
            GROUP BY p.id
            ORDER BY p.horario ASC
        `, [fechaTorneo], (err, rows) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            const totalInscritos = rows.reduce((sum, row) => sum + row.total_inscritos, 0);
            const totalCuposDisponibles = rows.reduce((sum, row) => sum + row.cupos_disponibles, 0);

            res.json({
                partidas: rows,
                fechaTorneo: fechaTorneo,
                totales: {
                    total_inscritos: totalInscritos,
                    total_cupos_disponibles: totalCuposDisponibles,
                    total_partidas: rows.length
                }
            });
        });
    });
});

// Export to Excel
app.get('/api/export/:partida_id?', (req, res) => {
    const { partida_id } = req.params;

    let query = `
        SELECT 
            i.id as 'Número',
            i.nombre_completo as 'Nombre Completo',
            i.id_freefire as 'ID Free Fire',
            i.nombre_juego as 'Nombre en Juego',
            i.whatsapp as 'WhatsApp',
            p.horario as 'Horario Partida',
            i.fecha_inscripcion as 'Fecha Inscripción'
        FROM inscripciones i
        JOIN partidas p ON i.partida_id = p.id
    `;

    const params = [];

    if (partida_id && partida_id !== 'todas') {
        query += ' WHERE i.partida_id = ?';
        params.push(partida_id);
    }

    query += ' ORDER BY p.horario, i.fecha_inscripcion';

    db.all(query, params, (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        // Create Excel workbook
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(rows);

        XLSX.utils.book_append_sheet(wb, ws, 'Inscritos');

        const filename = partida_id && partida_id !== 'todas'
            ? `inscritos_partida_${partida_id}.xlsx`
            : `inscritos_todas.xlsx`;

        const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.send(buffer);
    });
});

// Get tournament date
app.get('/api/tournament-date', (req, res) => {
    db.get('SELECT fecha_torneo FROM tournament_config WHERE id = 1', (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (row) {
            res.json({ fecha_torneo: row.fecha_torneo });
        } else {
            res.json({ fecha_torneo: new Date().toISOString().split('T')[0] });
        }
    });
});

// Update tournament date (admin only)
app.post('/api/admin/set-tournament-date', (req, res) => {
    const { nueva_fecha } = req.body;

    if (!nueva_fecha) {
        return res.status(400).json({ error: 'Fecha requerida' });
    }

    // Validate date format
    if (!/^\d{4}-\d{2}-\d{2}$/.test(nueva_fecha)) {
        return res.status(400).json({ error: 'Formato de fecha inválido. Usa YYYY-MM-DD' });
    }

    db.run('UPDATE tournament_config SET fecha_torneo = ? WHERE id = 1', [nueva_fecha], (err) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        // Check if partidas exist for new date
        db.get('SELECT COUNT(*) as count FROM partidas WHERE fecha = ?', [nueva_fecha], (err, row) => {
            if (row && row.count === 0) {
                createPartidasForDate(nueva_fecha);
            }

            res.json({
                success: true,
                message: 'Fecha del torneo actualizada',
                nueva_fecha: nueva_fecha
            });
        });
    });
});

// Clear old tournament data (admin only)
app.post('/api/admin/clear-old-data', (req, res) => {
    const { fecha_a_limpiar } = req.body;

    if (!fecha_a_limpiar) {
        return res.status(400).json({ error: 'Fecha requerida' });
    }

    // First delete inscriptions for that date's partidas
    db.run(`
        DELETE FROM inscripciones 
        WHERE partida_id IN (
            SELECT id FROM partidas WHERE fecha = ?
        )
    `, [fecha_a_limpiar], (err) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        // Then delete the partidas
        db.run('DELETE FROM partidas WHERE fecha = ?', [fecha_a_limpiar], function (err) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.json({
                success: true,
                message: `Datos del ${fecha_a_limpiar} eliminados`,
                partidas_eliminadas: this.changes
            });
        });
    });
});

// Get tournament date
app.get('/api/tournament-date', (req, res) => {
    db.get('SELECT fecha_torneo FROM tournament_config WHERE id = 1', (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (row) {
            res.json({ fecha_torneo: row.fecha_torneo });
        } else {
            res.json({ fecha_torneo: new Date().toISOString().split('T')[0] });
        }
    });
});

// Update tournament date (admin only)
app.post('/api/admin/set-tournament-date', (req, res) => {
    const { nueva_fecha } = req.body;

    if (!nueva_fecha) {
        return res.status(400).json({ error: 'Fecha requerida' });
    }

    // Validate date format
    if (!/^\d{4}-\d{2}-\d{2}$/.test(nueva_fecha)) {
        return res.status(400).json({ error: 'Formato de fecha inválido. Usa YYYY-MM-DD' });
    }

    db.run('UPDATE tournament_config SET fecha_torneo = ? WHERE id = 1', [nueva_fecha], (err) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        // Check if partidas exist for new date
        db.get('SELECT COUNT(*) as count FROM partidas WHERE fecha = ?', [nueva_fecha], (err, row) => {
            if (row && row.count === 0) {
                createPartidasForDate(nueva_fecha);
            }

            res.json({
                success: true,
                message: 'Fecha del torneo actualizada',
                nueva_fecha: nueva_fecha
            });
        });
    });
});

// Clear old tournament data (admin only)
app.post('/api/admin/clear-old-data', (req, res) => {
    const { fecha_a_limpiar } = req.body;

    if (!fecha_a_limpiar) {
        return res.status(400).json({ error: 'Fecha requerida' });
    }

    // First delete inscriptions for that date's partidas
    db.run(`
        DELETE FROM inscripciones 
        WHERE partida_id IN (
            SELECT id FROM partidas WHERE fecha = ?
        )
    `, [fecha_a_limpiar], (err) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        // Then delete the partidas
        db.run('DELETE FROM partidas WHERE fecha = ?', [fecha_a_limpiar], function (err) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.json({
                success: true,
                message: `Datos del ${fecha_a_limpiar} eliminados`,
                partidas_eliminadas: this.changes
            });
        });
    });
});

// Update admin password
app.post('/api/admin/change-password', (req, res) => {
    const { old_password, new_password } = req.body;

    db.get('SELECT password FROM admin_config WHERE id = 1', (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        if (row && row.password === old_password) {
            db.run('UPDATE admin_config SET password = ? WHERE id = 1', [new_password], (err) => {
                if (err) {
                    return res.status(500).json({ error: err.message });
                }
                res.json({ success: true, message: 'Contraseña actualizada' });
            });
        } else {
            res.status(401).json({ error: 'Contraseña actual incorrecta' });
        }
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📊 Admin panel: http://localhost:${PORT}/admin.html`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    db.close((err) => {
        if (err) {
            console.error(err.message);
        }
        console.log('\n👋 Database connection closed');
        process.exit(0);
    });
});

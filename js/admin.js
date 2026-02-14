// Admin panel logic - Updated for local API

// Get elements
const loginSection = document.getElementById('loginSection');
const dashboardSection = document.getElementById('dashboardSection');
const loginForm = document.getElementById('loginForm');
const errorLogin = document.getElementById('errorLogin');
const logoutBtn = document.getElementById('logoutBtn');
const exportExcelBtn = document.getElementById('exportExcel');
const refreshDataBtn = document.getElementById('refreshData');
const searchInput = document.getElementById('searchInput');
const tableBody = document.getElementById('tableBody');

const partidaFilter = document.getElementById('partidaFilter');

// Date management elements
const tournamentDateDisplay = document.getElementById('tournamentDateDisplay');
const toggleDateEditBtn = document.getElementById('toggleDateEdit');
const dateEditControls = document.getElementById('dateEditControls');
const newTournamentDateInput = document.getElementById('newTournamentDate');
const saveDateBtn = document.getElementById('saveDateBtn');
const nextDayBtn = document.getElementById('nextDayBtn');
const clearOldDataBtn = document.getElementById('clearOldDataBtn');

// Stats elements
const totalRegistrationsEl = document.getElementById('totalRegistrations');
const availableQuotaEl = document.getElementById('availableQuota');
const percentFilledEl = document.getElementById('percentFilled');

// All inscriptions data
let allInscripciones = [];
let isLoggedIn = false;

// Check if logged in
const token = localStorage.getItem('admin_token');
if (token === 'admin-logged-in') {
    showDashboard();
    loadData();
} else {
    showLogin();
}

// Login
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const password = document.getElementById('adminPassword').value;

    try {
        const result = await API.adminLogin(password);

        if (result.success) {
            localStorage.setItem('admin_token', result.token);
            isLoggedIn = true;
            errorLogin.classList.remove('active');
            showDashboard();
            loadData();
        }
    } catch (error) {
        console.error('Login error:', error);
        errorLogin.textContent = error.message || 'Credenciales incorrectas. Por favor intenta de nuevo.';
        errorLogin.classList.add('active');
    }
});

// Logout
logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('admin_token');
    isLoggedIn = false;
    showLogin();
});

// Show/hide sections
function showLogin() {
    loginSection.style.display = 'block';
    dashboardSection.classList.remove('active');
}

function showDashboard() {
    loginSection.style.display = 'none';
    dashboardSection.classList.add('active');
}

// Load all data
async function loadData() {
    try {
        // Load stats and partidas
        const stats = await API.getStats();
        updateStats(stats);
        updatePartidaFilter(stats.partidas);

        // Load inscriptions
        await loadInscripciones();

        // Load tournament date
        await loadTournamentDate();

    } catch (error) {
        console.error('Error loading data:', error);
        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="no-data">
                    Error al cargar los datos. Por favor recarga la página.
                </td>
            </tr>
        `;
    }
}

// Update stats
function updateStats(stats) {
    const { totales } = stats;

    totalRegistrationsEl.textContent = totales.total_inscritos;
    availableQuotaEl.textContent = totales.total_cupos_disponibles;

    const totalCupos = totales.total_partidas * 50;
    const percent = totalCupos > 0 ? Math.round((totales.total_inscritos / totalCupos) * 100) : 0;
    percentFilledEl.textContent = `${percent}%`;
}

// Update partida filter
function updatePartidaFilter(partidas) {
    if (!partidaFilter) return;

    partidaFilter.innerHTML = '<option value="">Todas las partidas</option>';

    partidas.forEach(partida => {
        const [hours, mins] = partida.horario.split(':');
        const hour12 = hours > 12 ? hours - 12 : hours;
        const ampm = hours >= 12 ? 'PM' : 'AM';
        const horarioFormatted = `${hour12}:${mins} ${ampm}`;

        const option = document.createElement('option');
        option.value = partida.id;
        option.textContent = `${horarioFormatted} (${partida.total_inscritos} inscritos)`;
        partidaFilter.appendChild(option);
    });
}

// Load inscriptions
async function loadInscripciones(partidaId = null) {
    try {
        const inscripciones = await API.getInscripciones(partidaId);
        allInscripciones = inscripciones;
        displayInscripciones(inscripciones);
    } catch (error) {
        console.error('Error loading inscriptions:', error);
        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="no-data">
                    Error al cargar las inscripciones.
                </td>
            </tr>
        `;
    }
}

// Display inscriptions
function displayInscripciones(inscripciones) {
    if (inscripciones.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="no-data">
                    No hay inscripciones todavía.
                </td>
            </tr>
        `;
        return;
    }

    tableBody.innerHTML = inscripciones.map((insc, index) => {
        const date = insc.fecha_inscripcion ? new Date(insc.fecha_inscripcion).toLocaleDateString('es-CO') : 'N/A';

        // Format horario
        const [hours, mins] = insc.horario.split(':');
        const hour12 = hours > 12 ? hours - 12 : hours;
        const ampm = hours >= 12 ? 'PM' : 'AM';
        const horarioFormatted = `${hour12}:${mins} ${ampm}`;

        return `
            <tr>
                <td><strong>#${insc.id.toString().padStart(4, '0')}</strong></td>
                <td>${insc.nombre_completo || 'N/A'}</td>
                <td>${insc.id_freefire || 'N/A'}</td>
                <td>${insc.nombre_juego || 'N/A'}</td>
                <td>${insc.whatsapp || 'N/A'}</td>
                <td>${horarioFormatted}</td>
                <td>${date}</td>
            </tr>
        `;
    }).join('');
}

// Search functionality
searchInput.addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase().trim();

    if (searchTerm === '') {
        displayInscripciones(allInscripciones);
        return;
    }

    const filtered = allInscripciones.filter(insc => {
        return (
            (insc.nombre_completo && insc.nombre_completo.toLowerCase().includes(searchTerm)) ||
            (insc.id_freefire && insc.id_freefire.toLowerCase().includes(searchTerm)) ||
            (insc.nombre_juego && insc.nombre_juego.toLowerCase().includes(searchTerm)) ||
            (insc.whatsapp && insc.whatsapp.toLowerCase().includes(searchTerm))
        );
    });

    displayInscripciones(filtered);
});

// Partida filter
if (partidaFilter) {
    partidaFilter.addEventListener('change', (e) => {
        const partidaId = e.target.value;
        loadInscripciones(partidaId || null);
    });
}

// Refresh data
refreshDataBtn.addEventListener('click', () => {
    refreshDataBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Actualizando...';
    loadData().then(() => {
        refreshDataBtn.innerHTML = '<i class="fas fa-sync-alt"></i> Actualizar';
    });
});

// Export to Excel
exportExcelBtn.addEventListener('click', () => {
    const partidaId = partidaFilter ? partidaFilter.value : 'todas';
    const url = API.getExportURL(partidaId);
    window.open(url, '_blank');
});

// Date Management Logic
let currentTournamentDate = '';

async function loadTournamentDate() {
    try {
        updateTournamentDateDisplay('Cargando...');
        const data = await API.getTournamentDate();
        currentTournamentDate = data.fecha_torneo;

        // Format date for display
        const dateObj = new Date(currentTournamentDate + 'T12:00:00'); // Force noon to avoid timezone issues
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        const formattedDate = dateObj.toLocaleDateString('es-CO', options);

        updateTournamentDateDisplay(formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1));

        // Set input value
        newTournamentDateInput.value = currentTournamentDate;
    } catch (error) {
        console.error('Error loading date:', error);
        updateTournamentDateDisplay('Error al cargar fecha');
    }
}

function updateTournamentDateDisplay(text) {
    if (tournamentDateDisplay) {
        tournamentDateDisplay.textContent = text;
    }
}

// Toggle edit controls
if (toggleDateEditBtn) {
    toggleDateEditBtn.addEventListener('click', () => {
        if (dateEditControls.style.display === 'none') {
            dateEditControls.style.display = 'flex';
            newTournamentDateInput.focus();
        } else {
            dateEditControls.style.display = 'none';
        }
    });
}

// Save new date
if (saveDateBtn) {
    saveDateBtn.addEventListener('click', async () => {
        const newDate = newTournamentDateInput.value;
        if (!newDate) return alert('Por favor selecciona una fecha');

        if (confirm(`¿Cambiar fecha del torneo a ${newDate}?\nEsto creará nuevas partidas si no existen.`)) {
            try {
                saveDateBtn.disabled = true;
                await API.setTournamentDate(newDate);
                await loadData(); // Reload everything
                dateEditControls.style.display = 'none';
                alert('Fecha actualizada correctamente');
            } catch (error) {
                console.error('Error saving date:', error);
                alert('Error al guardar fecha: ' + error.message);
            } finally {
                saveDateBtn.disabled = false;
            }
        }
    });
}

// Next day
if (nextDayBtn) {
    nextDayBtn.addEventListener('click', async () => {
        if (!currentTournamentDate) return;

        const date = new Date(currentTournamentDate + 'T12:00:00');
        date.setDate(date.getDate() + 1);
        const nextDate = date.toISOString().split('T')[0];

        if (confirm(`¿Avanzar al siguiente día (${nextDate})?`)) {
            try {
                nextDayBtn.disabled = true;
                await API.setTournamentDate(nextDate);
                await loadData();
                dateEditControls.style.display = 'none';
            } catch (error) {
                console.error('Error changing date:', error);
                alert('Error al cambiar fecha: ' + error.message);
            } finally {
                nextDayBtn.disabled = false;
            }
        }
    });
}

// Clear old data
if (clearOldDataBtn) {
    clearOldDataBtn.addEventListener('click', async () => {
        const dateToClear = prompt('Ingresa la fecha a limpiar (YYYY-MM-DD):', getYesterdayDate());

        if (dateToClear && /^\d{4}-\d{2}-\d{2}$/.test(dateToClear)) {
            if (dateToClear === currentTournamentDate) {
                if (!confirm('⚠️ ESTÁS INTENTANDO BORRAR LA FECHA ACTUAL. ¿Estás seguro?')) return;
            }

            if (confirm(`¿Estás seguro de ELIMINAR TODOS los datos del ${dateToClear}?\nEsta acción no se puede deshacer.`)) {
                try {
                    clearOldDataBtn.disabled = true;
                    const result = await API.clearOldData(dateToClear);
                    alert(result.message);
                    if (dateToClear === currentTournamentDate) {
                        await loadData();
                    }
                } catch (error) {
                    console.error('Error clearing data:', error);
                    alert('Error al limpiar datos: ' + error.message);
                } finally {
                    clearOldDataBtn.disabled = false;
                }
            }
        }
    });
}

function getYesterdayDate() {
    if (!currentTournamentDate) return '';
    const date = new Date(currentTournamentDate + 'T12:00:00');
    date.setDate(date.getDate() - 1);
    return date.toISOString().split('T')[0];
}

// Main page logic - Display partidas and handle interactions

// WhatsApp number (replace with real number)
const WHATSAPP_NUMBER = '573003884853'; // Change this!

//Load and display partidas
async function loadPartidas() {
    const grid = document.getElementById('partidasGrid');

    try {
        const partidas = await API.getPartidas();

        if (!partidas || partidas.length === 0) {
            grid.innerHTML = `
                <div class="no-partidas">
                    <i class="fas fa-exclamation-circle"></i>
                    <p>No hay partidas disponibles en este momento</p>
                </div>
            `;
            return;
        }

        // Render partidas
        grid.innerHTML = partidas.map(partida => createPartidaCard(partida)).join('');

        // Update total quota counter
        updateQuotaCounter(partidas);

    } catch (error) {
        console.error('Error loading partidas:', error);
        grid.innerHTML = `
            <div class="error-state">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Error al cargar las partidas</p>
                <button onclick="loadPartidas()" class="btn-retry">
                    <i class="fas fa-sync-alt"></i> Reintentar
                </button>
            </div>
        `;
    }
}

// Create partido card HTML
function createPartidaCard(partida) {
    const { id, horario, cupos_disponibles, estado } = partida;
    const isLlena = estado === 'llena' || cupos_disponibles <= 0;
    const cuposClass = cupos_disponibles < 10 ? 'cupos-low' : '';

    // Format horario (19:00 -> 7:00 PM)
    const [hours, mins] = horario.split(':');
    const hour12 = hours > 12 ? hours - 12 : hours;
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const horarioFormatted = `${hour12}:${mins} ${ampm}`;

    // WhatsApp message
    const whatsappMessage = `Hola, quiero inscribirme en la partida de ${horarioFormatted}`;
    const whatsappURL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMessage)}`;

    return `
        <div class="partida-card ${isLlena ? 'llena' : ''}">
            <div class="partida-header">
                <div class="partida-time">
                    <i class="fas fa-clock"></i>
                    <span>${horarioFormatted}</span>
                </div>
                <div class="partida-status ${isLlena ? 'status-llena' : 'status-abierta'}">
                    ${isLlena ? '<i class="fas fa-lock"></i> Llena' : '<i class="fas fa-check-circle"></i> Disponible'}
                </div>
            </div>
            
            <div class="partida-cupos ${cuposClass}">
                <div class="cupos-number">${cupos_disponibles}</div>
                <div class="cupos-label">cupos disponibles</div>
            </div>
            
            <div class="partida-actions">
                ${!isLlena ? `
                    <a href="${whatsappURL}" target="_blank" class="btn-whatsapp">
                        <i class="fab fa-whatsapp"></i>
                        Contactar
                    </a>
                    <a href="registro.html?partida=${id}" class="btn-register">
                        <i class="fas fa-pen"></i>
                        Inscribirse
                    </a>
                ` : `
                    <button class="btn-disabled" disabled>
                        <i class="fas fa-ban"></i>
                        No disponible
                    </button>
                `}
            </div>
        </div>
    `;
}

// Update quota counter in hero section
function updateQuotaCounter(partidas) {
    const totalDisponibles = partidas.reduce((sum, p) => sum + p.cupos_disponibles, 0);
    const totalCupos = partidas.length * 50;

    const currentQuotaEl = document.getElementById('currentQuota');
    const maxQuotaEl = document.getElementById('maxQuota');

    if (currentQuotaEl && maxQuotaEl) {
        currentQuotaEl.textContent = totalDisponibles;
        maxQuotaEl.textContent = totalCupos;
    }
}

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Load tournament date
async function loadTournamentDate() {
    try {
        const data = await API.getTournamentDate();
        const dateElement = document.getElementById('publicDateDisplay');
        const container = document.getElementById('tournamentDateContainer');

        if (dateElement && data.fecha_torneo) {
            // Force noon to avoid timezone issues
            const dateObj = new Date(data.fecha_torneo + 'T12:00:00');
            const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
            const formattedDate = dateObj.toLocaleDateString('es-CO', options);

            dateElement.textContent = formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1);
            if (container) container.style.display = 'inline-block';
        }
    } catch (error) {
        console.error('Error loading date:', error);
    }
}

// Load partidas on page load
document.addEventListener('DOMContentLoaded', () => {
    loadPartidas();
    loadTournamentDate();

    // Refresh every 30 seconds
    setInterval(() => {
        loadPartidas();
        loadTournamentDate();
    }, 30000);
});

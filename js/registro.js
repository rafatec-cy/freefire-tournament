// Registration form logic - Updated for local API

// Get form elements
const form = document.getElementById('registrationForm');
const partidaSelect = document.getElementById('partidaSelect');
const partidaInfo = document.getElementById('partidaInfo');
const cuposText = document.getElementById('cuposText');
const submitBtn = document.getElementById('submitBtn');
const successModal = document.getElementById('successModal');
const registrationNumberEl = document.getElementById('registrationNumber');
const closeModalBtn = document.getElementById('closeModal');

// Store partidas data
let partidasData = [];

// Load partidas on page load
async function loadPartidas() {
    try {
        if (!partidaSelect) {
            console.error('Elemento partidaSelect no encontrado');
            return;
        }

        const partidas = await API.getPartidas();
        partidasData = partidas;

        if (!partidas || partidas.length === 0) {
            partidaSelect.innerHTML = '<option value="">🚫 No hay partidas disponibles</option>';
            const msg = document.createElement('option');
            msg.disabled = true;
            msg.textContent = 'Contacta al administrador';
            partidaSelect.appendChild(msg);
            return;
        }

        // Populate select
        partidaSelect.innerHTML = '<option value="">Selecciona una partida</option>';

        partidas.forEach(partida => {
            const { id, horario, cupos_disponibles, estado } = partida;

            // Format horario
            const [hours, mins] = horario.split(':');
            const hour12 = parseInt(hours) > 12 ? parseInt(hours) - 12 : parseInt(hours);
            const ampm = parseInt(hours) >= 12 ? 'PM' : 'AM';
            const horarioFormatted = `${hour12 === 0 ? 12 : hour12}:${mins} ${ampm}`;

            const option = document.createElement('option');
            option.value = id;
            option.textContent = `${horarioFormatted} - ${cupos_disponibles} cupos disponibles`;

            if (estado === 'llena' || cupos_disponibles <= 0) {
                option.disabled = true;
                option.textContent += ' (LLENA)';
            }

            partidaSelect.appendChild(option);
        });

        // Check for URL parameter
        const urlParams = new URLSearchParams(window.location.search);
        const partidaId = urlParams.get('partida');

        if (partidaId) {
            const partida = partidasData.find(p => p.id == partidaId);
            if (partida && partida.estado !== 'llena' && partida.cupos_disponibles > 0) {
                partidaSelect.value = partidaId;
                updatePartidaInfo();
            } else if (partida) {
                alert('La partida seleccionada ya está llena. Por favor elige otra.');
            }
        }

    } catch (error) {
        console.error('Error loading partidas:', error);
        if (partidaSelect) {
            partidaSelect.innerHTML = '<option value="">⚠️ Error al cargar horarios</option>';
            const errorMsg = document.createElement('option');
            errorMsg.disabled = true;
            errorMsg.textContent = 'Verifica que el servidor esté activo';
            partidaSelect.appendChild(errorMsg);
        }
    }
}

// Update partida info when selection changes
partidaSelect.addEventListener('change', updatePartidaInfo);

function updatePartidaInfo() {
    const selectedId = partidaSelect.value;

    if (!selectedId) {
        partidaInfo.style.display = 'none';
        return;
    }

    const partida = partidasData.find(p => p.id == selectedId);
    if (partida) {
        const cupos = partida.cupos_disponibles;
        cuposText.textContent = `${cupos} cupo${cupos !== 1 ? 's' : ''} disponible${cupos !== 1 ? 's' : ''}`;
        partidaInfo.style.display = 'flex';

        if (cupos < 10) {
            partidaInfo.style.color = 'var(--color-red-primary)';
        } else {
            partidaInfo.style.color = 'var(--color-gold-primary)';
        }
    }
}

// Form validation
function validateForm(formData) {
    let isValid = true;

    // Partida
    if (!formData.partida_id) {
        showError('errorPartida', 'Por favor selecciona una partida.');
        isValid = false;
    } else {
        hideError('errorPartida');
    }

    // Nombre completo
    if (!formData.nombre_completo || formData.nombre_completo.trim().length < 3) {
        showError('errorNombre', 'El nombre debe tener al menos 3 caracteres.');
        isValid = false;
    } else {
        hideError('errorNombre');
    }

    // ID Free Fire
    if (!formData.id_freefire || !/^\d+$/.test(formData.id_freefire)) {
        showError('errorID', 'El ID de Free Fire debe contener solo números.');
        isValid = false;
    } else {
        hideError('errorID');
    }

    // Nombre en juego
    if (!formData.nombre_juego || formData.nombre_juego.trim().length < 2) {
        showError('errorNombreJuego', 'El nombre en el juego es requerido.');
        isValid = false;
    } else {
        hideError('errorNombreJuego');
    }

    // WhatsApp
    if (!formData.whatsapp || formData.whatsapp.trim().length < 10) {
        showError('errorWhatsApp', 'Por favor ingresa un número de WhatsApp válido.');
        isValid = false;
    } else {
        hideError('errorWhatsApp');
    }

    return isValid;
}

// Show error
function showError(elementId, message) {
    const errorEl = document.getElementById(elementId);
    if (errorEl) {
        errorEl.textContent = message;
        errorEl.classList.add('active');
    }
}

// Hide error
function hideError(elementId) {
    const errorEl = document.getElementById(elementId);
    if (errorEl) {
        errorEl.classList.remove('active');
    }
}

// Form submit
form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Get form data
    const formData = {
        partida_id: partidaSelect.value,
        nombre_completo: document.getElementById('nombreCompleto').value.trim(),
        id_freefire: document.getElementById('idFreeFire').value.trim(),
        nombre_juego: document.getElementById('nombreJuego').value.trim(),
        whatsapp: document.getElementById('whatsapp').value.trim()
    };

    // Validate
    if (!validateForm(formData)) {
        return;
    }

    // Disable submit button
    submitBtn.disabled = true;
    submitBtn.classList.add('loading');
    submitBtn.querySelector('span').textContent = 'PROCESANDO...';

    try {
        const result = await API.createInscripcion(formData);

        // Show success modal
        registrationNumberEl.textContent = `#${result.numero_inscripcion.toString().padStart(4, '0')}`;
        successModal.classList.add('active');

        // Reset form
        form.reset();
        partidaInfo.style.display = 'none';

        // Reload partidas to update cupos
        await loadPartidas();

    } catch (error) {
        console.error('Error submitting form:', error);
        alert(error.message || 'Hubo un error al procesar tu inscripción. Por favor intenta de nuevo.');
    } finally {
        submitBtn.disabled = false;
        submitBtn.classList.remove('loading');
        submitBtn.querySelector('span').textContent = 'CONFIRMAR INSCRIPCIÓN';
    }
});

// Close modal
closeModalBtn.addEventListener('click', () => {
    successModal.classList.remove('active');
    window.location.href = 'index.html';
});

// Load partidas on page load
document.addEventListener('DOMContentLoaded', loadPartidas);

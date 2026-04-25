const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

const chatBox = document.getElementById('chatBox');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');

async function ejecutarSistema() {
    const prompt = userInput.value.trim();
    if (!prompt) return;

    // 1. Mostrar mensaje del usuario
    chatBox.innerHTML += `<div class="message user-msg"><b>Tú:</b> ${prompt}</div>`;
    userInput.value = '';

    // 2. Crear espacio para la respuesta
    const aiDiv = document.createElement('div');
    aiDiv.className = 'message ai-msg';
    aiDiv.innerHTML = '<span class="neon-text">Sincronizando con el núcleo...</span>';
    chatBox.appendChild(aiDiv);
    chatBox.scrollTop = chatBox.scrollHeight;

    try {
        // Lógica de Imágenes: Si el usuario pide "imagen", "foto" o "dibujo"
        if (prompt.toLowerCase().includes("imagen") || prompt.toLowerCase().includes("foto")) {
            const query = prompt.replace(/imagen|foto|dame|una|de/gi, "").trim();
            aiDiv.innerHTML = `
                <p class="neon-yellow">Generando visualización para: ${query}</p>
                <img src="https://pollinations.ai/p/${encodeURIComponent(query)}?width=1080&height=720&seed=42" 
                     style="width:100%; border: 2px solid #00ffcc; border-radius: 10px; margin-top: 10px;"
                     alt="Generando..." />
            `;
            return;
        }

        // Búsqueda de Información (Gemini)
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }]
            })
        });

        const data = await response.json();
        if (data.error) throw new Error(data.error.message);

        const respuestaIA = data.candidates[0].content.parts[0].text;
        // Usamos marked si está disponible, si no, texto plano
        aiDiv.innerHTML = window.marked ? marked.parse(respuestaIA) : respuestaIA;

    } catch (error) {
        aiDiv.innerHTML = `<b style="color:red">ERROR DE ENLACE:</b> ${error.message}`;
    }
    chatBox.scrollTop = chatBox.scrollHeight;
}

// ASIGNACIÓN DIRECTA DEL BOTÓN
sendBtn.addEventListener('click', ejecutarSistema);

// ENTER PARA ENVIAR
userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        ejecutarSistema();
    }
});
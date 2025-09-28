// script.js

// Esperar o DOM carregar completamente
document.addEventListener('DOMContentLoaded', function() {
    
    // ===== NAVBAR SCROLL EFFECT =====
    const navbar = document.querySelector('.navbar');
    
    window.addEventListener('scroll', function() {
        if (window.scrollY > 100) {
            navbar.style.background = 'rgba(255, 255, 255, 0.98)';
            navbar.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.1)';
        } else {
            navbar.style.background = 'rgba(255, 255, 255, 0.95)';
            navbar.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
        }
    });

    // ===== SMOOTH SCROLL =====
    const navLinks = document.querySelectorAll('.nav-link, .navbar-brand');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            if (targetId.startsWith('#')) {
                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    const offsetTop = targetElement.offsetTop - 80;
                    
                    window.scrollTo({
                        top: offsetTop,
                        behavior: 'smooth'
                    });
                    
                    // Fechar navbar mobile após clique
                    const navbarCollapse = document.querySelector('.navbar-collapse');
                    if (navbarCollapse.classList.contains('show')) {
                        bootstrap.Collapse.getInstance(navbarCollapse).hide();
                    }
                }
            }
        });
    });

    // ===== FORM SUBMISSION =====
    const reservationForm = document.getElementById('reservation');
    
    if (reservationForm) {
        reservationForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Coletar dados do formulário
            const formData = {
                nome: this.querySelector('input[type="text"]').value,
                telefone: this.querySelector('input[type="tel"]').value,
                email: this.querySelector('input[type="email"]').value,
                pessoas: this.querySelector('input[type="number"]').value,
                data: this.querySelector('input[type="date"]').value,
                hora: this.querySelector('input[type="time"]').value,
                mensagem: this.querySelector('textarea').value
            };
            
            // Validação básica
            if (validarFormulario(formData)) {
                enviarReserva(formData);
            }
        });
    }

    // ===== MENU ITEM ANIMATION =====
    const menuItems = document.querySelectorAll('.menu-item');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animation = 'fadeInUp 0.6s ease-out forwards';
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });
    
    menuItems.forEach(item => {
        item.style.opacity = '0';
        observer.observe(item);
    });

    // ===== GALLERY LIGHTBOX =====
    const galleryItems = document.querySelectorAll('.gallery-item');
    
    galleryItems.forEach(item => {
        item.addEventListener('click', function() {
            const imgSrc = this.querySelector('img').src;
            abrirLightbox(imgSrc);
        });
    });

    // ===== SCROLL TO TOP BUTTON =====
    criarBotaoScrollTop();

    // ===== ANIMAÇÃO CONTADORES =====
    iniciarContadores();

    // ===== VALIDAÇÃO DE FORMULÁRIO EM TEMPO REAL =====
    const inputs = document.querySelectorAll('.form-control');
    
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            validarCampo(this);
        });
        
        input.addEventListener('input', function() {
            limparErro(this);
        });
    });

    // ===== HORÁRIO DE FUNCIONAMENTO =====
    atualizarStatusHorario();

    // ===== CARREGAMENTO DE IMAGENS =====
    preloadImages();
});

// ===== FUNÇÕES =====

// Validar formulário de reserva
function validarFormulario(dados) {
    const hoje = new Date().toISOString().split('T')[0];
    const horaAtual = new Date().toLocaleTimeString('pt-PT', { hour12: false });
    
    // Validar data (não pode ser no passado)
    if (dados.data < hoje) {
        mostrarAlerta('Por favor, selecione uma data futura.', 'error');
        return false;
    }
    
    // Se for hoje, validar hora
    if (dados.data === hoje && dados.hora <= horaAtual) {
        mostrarAlerta('Para reservas no mesmo dia, selecione uma hora futura.', 'error');
        return false;
    }
    
    // Validar número de pessoas
    if (dados.pessoas < 1 || dados.pessoas > 20) {
        mostrarAlerta('Número de pessoas deve ser entre 1 e 20.', 'error');
        return false;
    }
    
    return true;
}

// Enviar reserva (simulação)
function enviarReserva(dados) {
    // Simular envio para o servidor
    mostrarAlerta('A processar sua reserva...', 'loading');
    
    setTimeout(() => {
        // Simular sucesso
        mostrarAlerta(`✅ Reserva confirmada para ${dados.pessoas} pessoas em ${formatarData(dados.data)} às ${dados.hora}h! Entraremos em contacto para confirmação.`, 'success');
        
        // Limpar formulário
        document.getElementById('reservation').reset();
        
        // Enviar para WhatsApp (opcional)
        const mensagemWhatsApp = `Olá! Gostaria de fazer uma reserva:
📅 Data: ${formatarData(dados.data)}
⏰ Hora: ${dados.hora}h
👥 Pessoas: ${dados.pessoas}
📞 Contacto: ${dados.telefone}
${dados.mensagem ? `💬 Mensagem: ${dados.mensagem}` : ''}`;
        
        // Atualizar link do WhatsApp
        const whatsappBtn = document.querySelector('.whatsapp-float');
        whatsappBtn.href = `https://wa.me/258841234567?text=${encodeURIComponent(mensagemWhatsApp)}`;
        
    }, 2000);
}

// Validar campo individual
function validarCampo(campo) {
    const valor = campo.value.trim();
    let erro = '';
    
    switch (campo.type) {
        case 'text':
            if (valor.length < 2) {
                erro = 'Nome deve ter pelo menos 2 caracteres';
            }
            break;
            
        case 'tel':
            if (!/^[0-9+]{9,}$/.test(valor)) {
                erro = 'Telefone inválido';
            }
            break;
            
        case 'email':
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) {
                erro = 'Email inválido';
            }
            break;
            
        case 'number':
            if (valor < 1 || valor > 20) {
                erro = 'Número de pessoas deve ser 1-20';
            }
            break;
            
        case 'date':
            const hoje = new Date().toISOString().split('T')[0];
            if (valor < hoje) {
                erro = 'Data não pode ser no passado';
            }
            break;
    }
    
    if (erro) {
        mostrarErroCampo(campo, erro);
        return false;
    }
    
    return true;
}

// Mostrar erro no campo
function mostrarErroCampo(campo, mensagem) {
    limparErro(campo);
    
    campo.style.borderColor = '#D92221';
    const erroDiv = document.createElement('div');
    erroDiv.className = 'erro-campo text-danger small mt-1';
    erroDiv.textContent = mensagem;
    
    campo.parentNode.appendChild(erroDiv);
}

// Limpar erro do campo
function limparErro(campo) {
    campo.style.borderColor = '';
    const erroExistente = campo.parentNode.querySelector('.erro-campo');
    if (erroExistente) {
        erroExistente.remove();
    }
}

// Mostrar alerta
function mostrarAlerta(mensagem, tipo) {
    // Remover alertas anteriores
    const alertasAnteriores = document.querySelectorAll('.alert-custom');
    alertasAnteriores.forEach(alerta => alerta.remove());
    
    const alerta = document.createElement('div');
    alerta.className = `alert-custom alert-${tipo}`;
    alerta.innerHTML = `
        <div class="alert-content">
            <span class="alert-message">${mensagem}</span>
            <button class="alert-close" onclick="this.parentElement.parentElement.remove()">×</button>
        </div>
    `;
    
    // Adicionar estilos dinamicamente
    const estilos = `
        <style>
            .alert-custom {
                position: fixed;
                top: 100px;
                right: 20px;
                z-index: 9999;
                min-width: 300px;
                max-width: 500px;
                animation: slideInRight 0.3s ease-out;
            }
            .alert-content {
                background: white;
                padding: 1rem 1.5rem;
                border-radius: 10px;
                box-shadow: 0 10px 30px rgba(0,0,0,0.2);
                border-left: 4px solid;
                display: flex;
                justify-content: between;
                align-items: center;
            }
            .alert-success .alert-content { border-color: #009246; }
            .alert-error .alert-content { border-color: #D92221; }
            .alert-loading .alert-content { border-color: #F8C300; }
            .alert-message { flex: 1; margin-right: 1rem; }
            .alert-close {
                background: none;
                border: none;
                font-size: 1.5rem;
                cursor: pointer;
                color: #666;
            }
            @keyframes slideInRight {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        </style>
    `;
    
    document.head.insertAdjacentHTML('beforeend', estilos);
    document.body.appendChild(alerta);
    
    // Auto-remover após 5 segundos (exceto loading)
    if (tipo !== 'loading') {
        setTimeout(() => {
            if (alerta.parentElement) {
                alerta.remove();
            }
        }, 5000);
    }
}

// Criar botão scroll to top
function criarBotaoScrollTop() {
    const botao = document.createElement('button');
    botao.innerHTML = '↑';
    botao.className = 'scroll-top-btn';
    botao.setAttribute('aria-label', 'Voltar ao topo');
    
    // Adicionar estilos
    const estilos = `
        <style>
            .scroll-top-btn {
                position: fixed;
                bottom: 90px;
                right: 25px;
                width: 50px;
                height: 50px;
                background: var(--primary);
                color: white;
                border: none;
                border-radius: 50%;
                cursor: pointer;
                font-size: 1.2rem;
                box-shadow: 0 5px 15px rgba(217, 34, 33, 0.3);
                z-index: 999;
                opacity: 0;
                visibility: hidden;
                transition: all 0.3s ease;
            }
            .scroll-top-btn.visible {
                opacity: 1;
                visibility: visible;
            }
            .scroll-top-btn:hover {
                background: var(--secondary);
                transform: translateY(-3px);
            }
        </style>
    `;
    
    document.head.insertAdjacentHTML('beforeend', estilos);
    document.body.appendChild(botao);
    
    // Mostrar/ocultar botão
    window.addEventListener('scroll', function() {
        if (window.scrollY > 500) {
            botao.classList.add('visible');
        } else {
            botao.classList.remove('visible');
        }
    });
    
    // Funcionalidade de clique
    botao.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// Lightbox para galeria
function abrirLightbox(src) {
    const lightbox = document.createElement('div');
    lightbox.className = 'lightbox';
    lightbox.innerHTML = `
        <div class="lightbox-content">
            <img src="${src}" alt="Imagem ampliada">
            <button class="lightbox-close">×</button>
            <button class="lightbox-prev">‹</button>
            <button class="lightbox-next">›</button>
        </div>
    `;
    
    // Adicionar estilos
    const estilos = `
        <style>
            .lightbox {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0,0,0,0.9);
                display: flex;
                justify-content: center;
                align-items: center;
                z-index: 9999;
                animation: fadeIn 0.3s ease;
            }
            .lightbox-content {
                position: relative;
                max-width: 90%;
                max-height: 90%;
            }
            .lightbox-content img {
                max-width: 100%;
                max-height: 90vh;
                border-radius: 10px;
            }
            .lightbox-close, .lightbox-prev, .lightbox-next {
                position: absolute;
                background: rgba(255,255,255,0.2);
                color: white;
                border: none;
                font-size: 2rem;
                width: 50px;
                height: 50px;
                border-radius: 50%;
                cursor: pointer;
                transition: all 0.3s ease;
            }
            .lightbox-close { top: -60px; right: 0; }
            .lightbox-prev { left: -60px; top: 50%; transform: translateY(-50%); }
            .lightbox-next { right: -60px; top: 50%; transform: translateY(-50%); }
            .lightbox-close:hover, .lightbox-prev:hover, .lightbox-next:hover {
                background: var(--primary);
            }
            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            @media (max-width: 768px) {
                .lightbox-prev, .lightbox-next { display: none; }
            }
        </style>
    `;
    
    document.head.insertAdjacentHTML('beforeend', estilos);
    document.body.appendChild(lightbox);
    
    // Fechar lightbox
    lightbox.addEventListener('click', function(e) {
        if (e.target === lightbox) {
            lightbox.remove();
        }
    });
    
    const closeBtn = lightbox.querySelector('.lightbox-close');
    closeBtn.addEventListener('click', function() {
        lightbox.remove();
    });
    
    // Navegação (simplificada)
    const prevBtn = lightbox.querySelector('.lightbox-prev');
    const nextBtn = lightbox.querySelector('.lightbox-next');
    
    prevBtn.style.display = 'none';
    nextBtn.style.display = 'none';
}

// Atualizar status do horário
function atualizarStatusHorario() {
    const agora = new Date();
    const hora = agora.getHours();
    const diaSemana = agora.getDay();
    
    const statusElement = document.createElement('div');
    statusElement.className = 'status-horario';
    
    let estaAberto = false;
    let mensagem = '';
    
    // Verificar horário (Seg-Dom: 11h-22h)
    if (hora >= 11 && hora < 22) {
        estaAberto = true;
        const fechaEm = 22 - hora;
        mensagem = `🟢 Aberto agora - Fecha em ${fechaEm} hora${fechaEm > 1 ? 's' : ''}`;
    } else {
        const abreEm = hora < 11 ? 11 - hora : (24 - hora) + 11;
        mensagem = `🔴 Fechado - Abre em ${abreEm} hora${abreEm > 1 ? 's' : ''}`;
    }
    
    statusElement.innerHTML = `
        <style>
            .status-horario {
                background: var(--dark);
                color: white;
                padding: 0.5rem 1rem;
                border-radius: 20px;
                font-size: 0.9rem;
                margin-left: 1rem;
            }
            @media (max-width: 768px) {
                .status-horario {
                    margin: 0.5rem 0;
                    text-align: center;
                }
            }
        </style>
        ${mensagem}
    `;
    
    // Adicionar ao navbar (após o número de telefone)
    const contactInfo = document.querySelector('.contact-info');
    if (contactInfo) {
        const existingStatus = contactInfo.querySelector('.status-horario');
        if (existingStatus) {
            existingStatus.remove();
        }
        contactInfo.querySelector('.contact-item:nth-child(2)').appendChild(statusElement);
    }
}

// Formatadores
function formatarData(data) {
    const [ano, mes, dia] = data.split('-');
    return `${dia}/${mes}/${ano}`;
}

// Preload de imagens (opcional)
function preloadImages() {
    const images = [
        'https://images.unsplash.com/photo-1555396273-367ea4eb4db5',
        'https://images.unsplash.com/photo-1546833999-b9f581a1996d',
        'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b',
        'https://images.unsplash.com/photo-1565958011703-44f9829ba187'
    ];
    
    images.forEach(src => {
        const img = new Image();
        img.src = src;
    });
}

// Iniciar contadores (para estatísticas futuras)
function iniciarContadores() {
    // Pode ser usado para mostrar números (anos de experiência, clientes, etc.)
    const contadores = document.querySelectorAll('.contador');
    
    contadores.forEach(contador => {
        const alvo = +contador.getAttribute('data-alvo');
        const duracao = 2000;
        const incremento = alvo / (duracao / 16);
        let atual = 0;
        
        const timer = setInterval(() => {
            atual += incremento;
            if (atual >= alvo) {
                contador.textContent = alvo;
                clearInterval(timer);
            } else {
                contador.textContent = Math.floor(atual);
            }
        }, 16);
    });
}

// Intersection Observer para animações
function observarElementos() {
    const elementos = document.querySelectorAll('.fade-in-up');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });
    
    elementos.forEach(el => observer.observe(el));
}

// Inicializar quando a página carregar
window.addEventListener('load', function() {
    observarElementos();
    atualizarStatusHorario();
});

// Adicionar classe de carregamento
document.body.classList.add('loaded');
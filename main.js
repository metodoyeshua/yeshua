/*!
 * Instituto YESHUA - Main JavaScript
 * Versão otimizada para produção
 * Copyright 2025 Instituto YESHUA
 */

(function() {
    'use strict';
    
    // ============================================
    // CONFIGURAÇÃO DA URL DO CHECKOUT
    // ============================================
    // Substitua "SUA_URL_CHECKOUT_AQUI" pela URL real do seu checkout
    const CHECKOUT_URL = "SUA_URL_CHECKOUT_AQUI";
    
    // ============================================
    // VARIÁVEIS GLOBAIS
    // ============================================
    let isScrolling = false;
    
    // ============================================
    // UTILITÁRIOS
    // ============================================
    
    /**
     * Debounce function para otimizar performance
     */
    function debounce(func, wait, immediate) {
        let timeout;
        return function executedFunction() {
            const context = this;
            const args = arguments;
            const later = function() {
                timeout = null;
                if (!immediate) func.apply(context, args);
            };
            const callNow = immediate && !timeout;
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
            if (callNow) func.apply(context, args);
        };
    }
    
    /**
     * Substitui texto no DOM
     */
    function replaceText(element) {
        if (element.nodeType === Node.TEXT_NODE) {
            element.textContent = element.textContent
                .replace(/\bcurso\b/gi, 'Método')
                .replace(/\bcursos\b/gi, 'Métodos')
                .replace(/\baulas\b/gi, 'Método')
                .replace(/\baula\b/gi, 'Método');
        } else {
            for (let child of element.childNodes) {
                replaceText(child);
            }
        }
    }
    
    /**
     * Scroll suave para elemento
     */
    function smoothScrollTo(target, options = {}) {
        if (isScrolling) return;
        
        isScrolling = true;
        const defaultOptions = {
            behavior: 'smooth',
            block: 'center',
            inline: 'nearest'
        };
        
        const finalOptions = { ...defaultOptions, ...options };
        target.scrollIntoView(finalOptions);
        
        // Reset flag após scroll completar
        setTimeout(() => {
            isScrolling = false;
        }, 1000);
    }
    
    /**
     * Adiciona animação de fade-in nos elementos
     */
    function initAnimations() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('fade-in');
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });
        
        // Observa elementos que devem ter animação
        document.querySelectorAll('.benefit-item, .feature-item, .section-heading').forEach(el => {
            observer.observe(el);
        });
    }
    
    // ============================================
    // CONFIGURAÇÃO DOS BOTÕES CTA
    // ============================================
    
    function setupCTAButtons() {
        const finalButton = document.querySelector('#purchase .cta-button.final');
        const otherButtons = document.querySelectorAll('.cta-button.primary');
        
        // Configure final button to go to checkout
        if (finalButton) {
            finalButton.href = CHECKOUT_URL;
            finalButton.target = '_blank';
            finalButton.rel = 'noopener noreferrer';
            
            finalButton.addEventListener('click', function(e) {
                // Analytics tracking
                if (typeof gtag !== 'undefined') {
                    gtag('event', 'click', {
                        event_category: 'CTA',
                        event_label: 'Final Checkout Button',
                        value: 1
                    });
                }
                
                console.log('Final CTA button clicked - redirecting to checkout');
            });
        }
        
        // Configure other buttons to scroll to final button
        otherButtons.forEach((button, index) => {
            button.href = '#purchase';
            
            // Add down arrow icon to primary buttons
            if (!button.querySelector('.down-arrow')) {
                const arrow = document.createElement('span');
                arrow.className = 'down-arrow';
                arrow.innerHTML = ' ↓';
                arrow.setAttribute('aria-hidden', 'true');
                button.appendChild(arrow);
            }
            
            button.addEventListener('click', function(e) {
                e.preventDefault();
                const target = document.querySelector('#purchase');
                
                if (target) {
                    // Analytics tracking
                    if (typeof gtag !== 'undefined') {
                        gtag('event', 'click', {
                            event_category: 'CTA',
                            event_label: `Primary Button ${index + 1}`,
                            value: 1
                        });
                    }
                    
                    smoothScrollTo(target, { block: 'center' });
                    console.log(`Primary CTA button ${index + 1} clicked - scrolling to final button`);
                }
            });
        });
    }
    
    // ============================================
    // SMOOTH SCROLLING PARA LINKS ÂNCORA
    // ============================================
    
    function setupSmoothScrolling() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                // Skip se for um botão CTA (eles têm seu próprio handler)
                if (this.classList.contains('cta-button')) {
                    return;
                }
                
                e.preventDefault();
                const targetId = this.getAttribute('href');
                const target = document.querySelector(targetId);
                
                if (target) {
                    smoothScrollTo(target, { block: 'start' });
                }
            });
        });
    }
    
    // ============================================
    // OTIMIZAÇÕES DE PERFORMANCE
    // ============================================
    
    /**
     * Lazy loading para imagens
     */
    function setupLazyLoading() {
        const images = document.querySelectorAll('img[loading="lazy"]');
        
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        img.src = img.dataset.src || img.src;
                        img.classList.remove('lazy');
                        imageObserver.unobserve(img);
                    }
                });
            });
            
            images.forEach(img => imageObserver.observe(img));
        }
    }
    
    /**
     * Preload de recursos críticos
     */
    function preloadCriticalResources() {
        // Preload checkout URL se disponível
        if (CHECKOUT_URL && CHECKOUT_URL !== "SUA_URL_CHECKOUT_AQUI") {
            const link = document.createElement('link');
            link.rel = 'dns-prefetch';
            link.href = new URL(CHECKOUT_URL).origin;
            document.head.appendChild(link);
        }
    }
    
    // ============================================
    // ANALYTICS E TRACKING
    // ============================================
    
    /**
     * Track scroll depth
     */
    function setupScrollTracking() {
        let scrollDepth = 0;
        const trackingPoints = [25, 50, 75, 90, 100];
        
        const trackScroll = debounce(() => {
            const scrollPercent = Math.round(
                (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100
            );
            
            trackingPoints.forEach(point => {
                if (scrollPercent >= point && scrollDepth < point) {
                    scrollDepth = point;
                    
                    if (typeof gtag !== 'undefined') {
                        gtag('event', 'scroll', {
                            event_category: 'Engagement',
                            event_label: `${point}%`,
                            value: point
                        });
                    }
                    
                    console.log(`Scroll depth: ${point}%`);
                }
            });
        }, 250);
        
        window.addEventListener('scroll', trackScroll);
    }
    
    /**
     * Track time on page
     */
    function setupTimeTracking() {
        let startTime = Date.now();
        let timeOnPage = 0;
        
        const trackTime = () => {
            timeOnPage = Math.round((Date.now() - startTime) / 1000);
            
            if (typeof gtag !== 'undefined') {
                gtag('event', 'timing_complete', {
                    name: 'time_on_page',
                    value: timeOnPage
                });
            }
        };
        
        // Track ao sair da página
        window.addEventListener('beforeunload', trackTime);
        
        // Track a cada 30 segundos
        setInterval(() => {
            if (timeOnPage > 0 && timeOnPage % 30 === 0) {
                console.log(`Time on page: ${timeOnPage}s`);
            }
        }, 1000);
    }
    
    // ============================================
    // INICIALIZAÇÃO
    // ============================================
    
    function init() {
        console.log('Instituto YESHUA - Initializing...');
        
        // Substitui texto
        replaceText(document.body);
        
        // Atualiza título da página se necessário
        if (document.title.includes('Curso')) {
            document.title = document.title.replace(/\bcurso\b/gi, 'Método');
        }
        
        // Configura funcionalidades
        setupCTAButtons();
        setupSmoothScrolling();
        setupLazyLoading();
        initAnimations();
        preloadCriticalResources();
        
        // Analytics
        setupScrollTracking();
        setupTimeTracking();
        
        console.log('Instituto YESHUA - Initialized successfully!');
    }
    
    // ============================================
    // DOM READY
    // ============================================
    
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
    
    // ============================================
    // ERROR HANDLING
    // ============================================
    
    window.addEventListener('error', (e) => {
        console.error('Instituto YESHUA - JavaScript Error:', e.error);
        
        if (typeof gtag !== 'undefined') {
            gtag('event', 'exception', {
                description: e.error.toString(),
                fatal: false
            });
        }
    });
    
})();
const PAGE_SPEED_STORAGE_KEY = 'toolkit-pagespeed-api-key';

const animationState = {
    activeView: 'css',
    outputs: {}
};

const frontendState = {
    activeView: 'css',
    outputs: {}
};

const colorState = {
    activeView: 'tokens',
    outputs: {}
};

let loadTestRunning = false;
let loadTestCancelled = false;
let allRunResults = [];
let currentQRCode = null;
let uploadedLogo = null;
let isPasswordVisible = false;
let passwordHistory = [];

const animationElements = {
    textInput: document.getElementById('textInput'),
    animationType: document.getElementById('animation'),
    duration: document.getElementById('duration'),
    delay: document.getElementById('delay'),
    iterations: document.getElementById('iterations'),
    direction: document.getElementById('direction'),
    fillMode: document.getElementById('fillMode'),
    textColor: document.getElementById('textColor'),
    textBgColor: document.getElementById('textBgColor'),
    fontSize: document.getElementById('fontSize'),
    fontSizeValue: document.getElementById('fontSizeValue'),
    fontWeight: document.getElementById('fontWeight'),
    fontFamily: document.getElementById('fontFamily'),
    textTransform: document.getElementById('textTransform'),
    letterSpacing: document.getElementById('letterSpacing'),
    transformOrigin: document.getElementById('transformOrigin'),
    timingFunction: document.getElementById('timingFunction'),
    splitText: document.getElementById('splitText'),
    staggerDelay: document.getElementById('staggerDelay'),
    animatedText: document.getElementById('animatedText'),
    codeOutput: document.getElementById('codeOutput'),
    outputMeta: document.getElementById('animationOutputMeta'),
    previewArea: document.querySelector('#text-animation .preview-area')
};

const frontendElements = {
    fluidMinSize: document.getElementById('fluidMinSize'),
    fluidMaxSize: document.getElementById('fluidMaxSize'),
    fluidMinViewport: document.getElementById('fluidMinViewport'),
    fluidMaxViewport: document.getElementById('fluidMaxViewport'),
    fluidLineHeight: document.getElementById('fluidLineHeight'),
    fluidWeight: document.getElementById('fluidWeight'),
    shadowX: document.getElementById('shadowX'),
    shadowY: document.getElementById('shadowY'),
    shadowBlur: document.getElementById('shadowBlur'),
    shadowSpread: document.getElementById('shadowSpread'),
    shadowOpacity: document.getElementById('shadowOpacity'),
    shadowColor: document.getElementById('shadowColor'),
    shadowInset: document.getElementById('shadowInset'),
    fluidPreviewCard: document.getElementById('fluidPreviewCard'),
    fluidPreviewHeading: document.getElementById('fluidPreviewHeading'),
    fluidPreviewBody: document.getElementById('fluidPreviewBody'),
    shadowPreviewCard: document.getElementById('shadowPreviewCard'),
    frontendCodeOutput: document.getElementById('frontendCodeOutput'),
    frontendOutputMeta: document.getElementById('frontendOutputMeta')
};

const colorElements = {
    contrastSampleText: document.getElementById('contrastSampleText'),
    contrastForeground: document.getElementById('contrastForeground'),
    contrastForegroundText: document.getElementById('contrastForegroundText'),
    contrastBackground: document.getElementById('contrastBackground'),
    contrastBackgroundText: document.getElementById('contrastBackgroundText'),
    contrastAccent: document.getElementById('contrastAccent'),
    contrastAccentText: document.getElementById('contrastAccentText'),
    contrastPreview: document.getElementById('contrastPreview'),
    contrastPreviewHeading: document.getElementById('contrastPreviewHeading'),
    contrastPreviewBody: document.getElementById('contrastPreviewBody'),
    contrastStatusBadge: document.getElementById('contrastStatusBadge'),
    contrastRatioValue: document.getElementById('contrastRatioValue'),
    contrastNormalStatus: document.getElementById('contrastNormalStatus'),
    contrastLargeStatus: document.getElementById('contrastLargeStatus'),
    colorCodeOutput: document.getElementById('colorCodeOutput'),
    colorOutputMeta: document.getElementById('colorOutputMeta')
};

const passwordInput = document.getElementById('passwordInput');

const keyframeMap = {
    fadeIn: '    from { opacity: 0; }\n    to { opacity: 1; }',
    fadeInUp: '    from { opacity: 0; transform: translateY(30px); }\n    to { opacity: 1; transform: translateY(0); }',
    fadeInDown: '    from { opacity: 0; transform: translateY(-30px); }\n    to { opacity: 1; transform: translateY(0); }',
    slideInLeft: '    from { transform: translateX(-100%); opacity: 0; }\n    to { transform: translateX(0); opacity: 1; }',
    slideInRight: '    from { transform: translateX(100%); opacity: 0; }\n    to { transform: translateX(0); opacity: 1; }',
    slideInUp: '    from { transform: translateY(100%); opacity: 0; }\n    to { transform: translateY(0); opacity: 1; }',
    slideInDown: '    from { transform: translateY(-100%); opacity: 0; }\n    to { transform: translateY(0); opacity: 1; }',
    typewriter: '    from { width: 0; }\n    to { width: 100%; }',
    glitch: '    0% { transform: translate(0); }\n    20% { transform: translate(-2px, 2px); }\n    40% { transform: translate(-2px, -2px); }\n    60% { transform: translate(2px, 2px); }\n    80% { transform: translate(2px, -2px); }\n    100% { transform: translate(0); }',
    bounce: '    0%, 20%, 50%, 80%, 100% { transform: translateY(0); }\n    40% { transform: translateY(-30px); }\n    60% { transform: translateY(-15px); }',
    bounceIn: '    0% { opacity: 0; transform: scale(0.3); }\n    50% { opacity: 1; transform: scale(1.05); }\n    70% { transform: scale(0.9); }\n    100% { opacity: 1; transform: scale(1); }',
    pulse: '    0% { transform: scale(1); }\n    50% { transform: scale(1.1); }\n    100% { transform: scale(1); }',
    rotate: '    from { transform: rotate(0deg); }\n    to { transform: rotate(360deg); }',
    rotateIn: '    from { opacity: 0; transform: rotate(-200deg); }\n    to { opacity: 1; transform: rotate(0); }',
    flip: '    from { transform: rotateY(0deg); }\n    to { transform: rotateY(360deg); }',
    flipInX: '    from { opacity: 0; transform: perspective(400px) rotateX(90deg); }\n    to { opacity: 1; transform: perspective(400px) rotateX(0deg); }',
    shake: '    0%, 100% { transform: translateX(0); }\n    10%, 30%, 50%, 70%, 90% { transform: translateX(-10px); }\n    20%, 40%, 60%, 80% { transform: translateX(10px); }',
    zoomIn: '    from { transform: scale(0); opacity: 0; }\n    to { transform: scale(1); opacity: 1; }',
    zoomInRotate: '    from { opacity: 0; transform: scale(0) rotate(-180deg); }\n    to { opacity: 1; transform: scale(1) rotate(0); }',
    rubberBand: '    0% { transform: scale(1, 1); }\n    30% { transform: scale(1.25, 0.75); }\n    40% { transform: scale(0.75, 1.25); }\n    50% { transform: scale(1.15, 0.85); }\n    65% { transform: scale(0.95, 1.05); }\n    75% { transform: scale(1.05, 0.95); }\n    100% { transform: scale(1, 1); }',
    swing: '    20% { transform: rotate(15deg); }\n    40% { transform: rotate(-10deg); }\n    60% { transform: rotate(5deg); }\n    80% { transform: rotate(-5deg); }\n    100% { transform: rotate(0deg); }',
    wobble: '    0% { transform: translateX(0%); }\n    15% { transform: translateX(-25%) rotate(-5deg); }\n    30% { transform: translateX(20%) rotate(3deg); }\n    45% { transform: translateX(-15%) rotate(-3deg); }\n    60% { transform: translateX(10%) rotate(2deg); }\n    75% { transform: translateX(-5%) rotate(-1deg); }\n    100% { transform: translateX(0%); }',
    jello: '    0%, 100% { transform: scale(1, 1); }\n    30% { transform: scale(1.25, 0.75); }\n    40% { transform: scale(0.75, 1.25); }\n    50% { transform: scale(1.15, 0.85); }\n    65% { transform: scale(0.95, 1.05); }\n    75% { transform: scale(1.05, 0.95); }',
    heartBeat: '    0% { transform: scale(1); }\n    14% { transform: scale(1.3); }\n    28% { transform: scale(1); }\n    42% { transform: scale(1.3); }\n    70% { transform: scale(1); }',
    glow: '    0%, 100% { text-shadow: 0 0 5px currentColor, 0 0 10px currentColor; }\n    50% { text-shadow: 0 0 20px currentColor, 0 0 30px currentColor, 0 0 40px currentColor; }',
    neon: '    0%, 100% { text-shadow: 0 0 10px currentColor, 0 0 20px currentColor, 0 0 30px currentColor; filter: brightness(1); }\n    50% { text-shadow: 0 0 20px currentColor, 0 0 40px currentColor, 0 0 60px currentColor; filter: brightness(1.5); }',
    float: '    0%, 100% { transform: translateY(0px); }\n    50% { transform: translateY(-20px); }',
    blinker: '    0%, 49% { opacity: 1; }\n    50%, 100% { opacity: 0; }',
    blinkerFast: '    0%, 49% { opacity: 1; }\n    50%, 100% { opacity: 0; }',
    blinkerSlow: '    0%, 49% { opacity: 1; }\n    50%, 100% { opacity: 0; }',
    blinkerRandom: '    0% { opacity: 1; }\n    10% { opacity: 0; }\n    20% { opacity: 1; }\n    30% { opacity: 0; }\n    35% { opacity: 1; }\n    45% { opacity: 0; }\n    55% { opacity: 1; }\n    60% { opacity: 0; }\n    70% { opacity: 1; }\n    80% { opacity: 0; }\n    90% { opacity: 1; }\n    100% { opacity: 0; }'
};

function toggleMobileMenu() {
    const navbar = document.getElementById('navbar');
    const hamburger = document.querySelector('.hamburger-btn');
    const backdrop = document.getElementById('mobileBackdrop');

    navbar.classList.toggle('mobile-active');
    hamburger.classList.toggle('active');
    backdrop.classList.toggle('active');
    document.body.style.overflow = navbar.classList.contains('mobile-active') ? 'hidden' : '';
}

document.addEventListener('click', (clickEvent) => {
    const navbar = document.getElementById('navbar');
    const hamburger = document.querySelector('.hamburger-btn');
    const backdrop = document.getElementById('mobileBackdrop');

    if (!navbar || !hamburger || !backdrop) {
        return;
    }

    const insideMenu = navbar.contains(clickEvent.target) || hamburger.contains(clickEvent.target);
    if (!insideMenu && navbar.classList.contains('mobile-active')) {
        navbar.classList.remove('mobile-active');
        hamburger.classList.remove('active');
        backdrop.classList.remove('active');
        document.body.style.overflow = '';
    }
});

function switchTab(tabId, trigger) {
    document.querySelectorAll('.tab-content').forEach((tab) => {
        tab.classList.remove('active');
    });

    document.querySelectorAll('.nav-item').forEach((button) => {
        button.classList.remove('active');
    });

    const nextTab = document.getElementById(tabId);
    if (nextTab) {
        nextTab.classList.add('active');
    }

    const triggerButton = trigger || document.querySelector(`[onclick*="${tabId}"]`);
    if (triggerButton) {
        triggerButton.classList.add('active');
    }

    const navbar = document.getElementById('navbar');
    const hamburger = document.querySelector('.hamburger-btn');
    const backdrop = document.getElementById('mobileBackdrop');
    if (navbar && navbar.classList.contains('mobile-active')) {
        navbar.classList.remove('mobile-active');
        hamburger.classList.remove('active');
        backdrop.classList.remove('active');
        document.body.style.overflow = '';
    }
}

function showToast(message, type = 'info', duration = 3000) {
    const container = document.getElementById('toastContainer');
    if (!container) {
        return;
    }

    const toast = document.createElement('div');
    toast.className = `notification ${type}`;

    let icon = 'fa-info-circle';
    let title = 'Info';

    if (type === 'success') {
        icon = 'fa-check-circle';
        title = 'Success';
    } else if (type === 'error') {
        icon = 'fa-exclamation-circle';
        title = 'Error';
    } else if (type === 'warning') {
        icon = 'fa-exclamation-triangle';
        title = 'Warning';
    }

    toast.innerHTML = `
        <div class="notiglow"></div>
        <div class="notiborderglow"></div>
        <div class="notititle"><i class="fas ${icon}"></i>${title}</div>
        <div class="notibody">${message}</div>
        <button class="toast-close" type="button" onclick="this.parentElement.remove()"><i class="fas fa-times"></i></button>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('hiding');
        setTimeout(() => {
            if (toast.parentElement) {
                toast.remove();
            }
        }, 250);
    }, duration);
}

function getKeyframesCode(animationName) {
    return keyframeMap[animationName] || '';
}

function getEffectiveDuration(animationName, requestedDuration) {
    if (animationName === 'blinkerFast') return 0.3;
    if (animationName === 'blinkerSlow') return 2;
    if (animationName === 'blinkerRandom') return 1.5;
    if (animationName === 'blinker') return 1;
    return Number(requestedDuration);
}

function escapeHtml(value) {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function formatFontFamily(fontFamily) {
    return fontFamily.replace(/,\s+/g, ', ');
}

function toKebabCase(value) {
    return value
        .replace(/([a-z])([A-Z])/g, '$1-$2')
        .replace(/\s+/g, '-')
        .toLowerCase();
}

function setPreviewTextStyles(settings) {
    const { animatedText, previewArea, fontSizeValue } = animationElements;
    previewArea.style.backgroundColor = settings.bgColor;
    animatedText.style.color = settings.color;
    animatedText.style.fontSize = `${settings.size}px`;
    animatedText.style.fontFamily = settings.font;
    animatedText.style.fontWeight = settings.fontWeight;
    animatedText.style.textTransform = settings.textTransform;
    animatedText.style.letterSpacing = `${settings.letterSpacing}px`;
    animatedText.style.transformOrigin = settings.transformOrigin;
    animatedText.style.display = 'inline-flex';
    animatedText.style.flexWrap = 'wrap';
    animatedText.style.justifyContent = 'center';
    animatedText.style.gap = settings.splitText ? '0' : '';
    fontSizeValue.textContent = `${settings.size}px`;
}

function renderAnimatedPreview(text, settings) {
    const { animatedText } = animationElements;
    const effectiveDuration = getEffectiveDuration(settings.animationName, settings.duration);
    const animationValue = `${settings.animationName} ${effectiveDuration}s ${settings.timing} ${settings.delay}s ${settings.iterations} ${settings.direction} ${settings.fillMode}`;

    animatedText.innerHTML = '';
    animatedText.classList.toggle('animated-split', settings.splitText && settings.animationName !== 'typewriter');
    animatedText.style.animation = 'none';
    animatedText.style.whiteSpace = '';
    animatedText.style.overflow = '';
    animatedText.style.borderRight = '';

    const shouldSplit = settings.splitText && settings.animationName !== 'typewriter';

    if (shouldSplit) {
        text.split('').forEach((character, index) => {
            const span = document.createElement('span');
            span.className = 'animated-char';
            span.textContent = character === ' ' ? '\u00A0' : character;
            span.style.animation = animationValue;
            span.style.animationDelay = `${Number(settings.delay) + (index * Number(settings.staggerDelay))}s`;
            span.style.display = 'inline-block';
            span.style.transformOrigin = settings.transformOrigin;
            animatedText.appendChild(span);
        });
        return;
    }

    animatedText.textContent = text;
    if (settings.animationName === 'typewriter') {
        animatedText.style.whiteSpace = 'nowrap';
        animatedText.style.overflow = 'hidden';
        animatedText.style.display = 'inline-block';
        animatedText.style.borderRight = `2px solid ${settings.color}`;
    }

    window.requestAnimationFrame(() => {
        animatedText.style.animation = animationValue;
    });
}

function buildAnimationOutputs(text, settings) {
    const effectiveDuration = getEffectiveDuration(settings.animationName, settings.duration);
    const animationValue = `${settings.animationName} ${effectiveDuration}s ${settings.timing} ${settings.delay}s ${settings.iterations} ${settings.direction} ${settings.fillMode}`;
    const typewriterStyles = settings.animationName === 'typewriter'
        ? `\n    white-space: nowrap;\n    overflow: hidden;\n    display: inline-block;\n    border-right: 2px solid ${settings.color};`
        : '';
    const baseCss = `.animated-text {\n    color: ${settings.color};\n    font-size: ${settings.size}px;\n    font-family: ${formatFontFamily(settings.font)};\n    font-weight: ${settings.fontWeight};\n    text-transform: ${settings.textTransform};\n    letter-spacing: ${settings.letterSpacing}px;\n    transform-origin: ${settings.transformOrigin};${typewriterStyles}\n    animation: ${animationValue};\n}\n\n@keyframes ${settings.animationName} {\n${getKeyframesCode(settings.animationName)}\n}`;
    const splitCss = settings.splitText && settings.animationName !== 'typewriter'
        ? `\n\n.animated-text {\n    display: inline-flex;\n    flex-wrap: wrap;\n    justify-content: center;\n}\n\n.animated-char {\n    display: inline-block;\n    animation: ${animationValue};\n}\n\n.animated-char:nth-child(n) {\n    animation-delay: calc(${settings.delay}s + (var(--char-index) * ${settings.staggerDelay}s));\n}`
        : '';
    const tailwindClass = [
        `text-[${settings.size}px]`,
        `font-[${settings.fontWeight}]`,
        settings.textTransform !== 'none' ? settings.textTransform : '',
        `tracking-[${settings.letterSpacing}px]`,
        `text-[${settings.color}]`,
        `origin-[${settings.transformOrigin.replace(/\s+/g, '_')}]`,
        `animate-[${settings.animationName}_${effectiveDuration}s_${toKebabCase(settings.timing)}_${settings.delay}s_${settings.iterations}_${settings.direction}_${settings.fillMode}]`
    ].filter(Boolean).join(' ');
    const htmlSnippet = settings.splitText && settings.animationName !== 'typewriter'
        ? `<div class="animated-text">\n${text.split('').map((character, index) => `  <span class="animated-char" style="--char-index:${index}">${character === ' ' ? '&nbsp;' : escapeHtml(character)}</span>`).join('\n')}\n</div>`
        : `<div class="animated-text">${escapeHtml(text)}</div>`;
    const reactSnippet = settings.splitText && settings.animationName !== 'typewriter'
        ? `const text = ${JSON.stringify(text)};\n\nexport function AnimatedHeadline() {\n  return (\n    <div className="animated-text" aria-label={text}>\n      {text.split('').map((character, index) => (\n        <span\n          key={\`\${character}-\${index}\`}\n          className="animated-char"\n          style={{ '--char-index': index }}\n        >\n          {character === ' ' ? '\\u00A0' : character}\n        </span>\n      ))}\n    </div>\n  );\n}`
        : `export function AnimatedHeadline() {\n  return <div className="animated-text">{${JSON.stringify(text)}}</div>;\n}`;

    animationState.outputs = {
        css: `${baseCss}${splitCss}`,
        tailwind: `<!-- Tailwind markup -->\n<div class="${tailwindClass}" style="font-family:${formatFontFamily(settings.font)}; background:${settings.bgColor};">\n  ${escapeHtml(text)}\n</div>\n\n/* Add this keyframe to your global CSS */\n@keyframes ${settings.animationName} {\n${getKeyframesCode(settings.animationName)}\n}`,
        html: `${htmlSnippet}\n\n<style>\n${baseCss}${splitCss}\n</style>`,
        react: `${reactSnippet}\n\n/* styles.css */\n${baseCss}${splitCss}`
    };
}

function renderAnimationOutput() {
    const labels = {
        css: 'Ready for direct CSS use.',
        tailwind: 'Tailwind utility output with one custom keyframe block.',
        html: 'Copy-paste demo snippet for static previews.',
        react: 'Component-ready JSX plus matching styles.'
    };

    animationElements.codeOutput.textContent = animationState.outputs[animationState.activeView] || '';
    animationElements.outputMeta.textContent = labels[animationState.activeView];
}

function setAnimationCodeView(view, trigger) {
    animationState.activeView = view;
    document.querySelectorAll('#text-animation .code-tab').forEach((button) => {
        button.classList.remove('active');
    });
    if (trigger) {
        trigger.classList.add('active');
    }
    renderAnimationOutput();
}

function updateAnimation() {
    const settings = {
        animationName: animationElements.animationType.value,
        duration: Number(animationElements.duration.value),
        delay: Number(animationElements.delay.value),
        iterations: animationElements.iterations.value,
        direction: animationElements.direction.value,
        fillMode: animationElements.fillMode.value,
        color: animationElements.textColor.value,
        bgColor: animationElements.textBgColor.value,
        size: Number(animationElements.fontSize.value),
        fontWeight: animationElements.fontWeight.value,
        font: animationElements.fontFamily.value,
        textTransform: animationElements.textTransform.value,
        letterSpacing: Number(animationElements.letterSpacing.value),
        transformOrigin: animationElements.transformOrigin.value,
        timing: animationElements.timingFunction.value,
        splitText: animationElements.splitText.checked,
        staggerDelay: Number(animationElements.staggerDelay.value)
    };
    const text = animationElements.textInput.value || 'Hello World!';

    setPreviewTextStyles(settings);
    renderAnimatedPreview(text, settings);
    buildAnimationOutputs(text, settings);
    renderAnimationOutput();
}

function restartAnimation() {
    updateAnimation();
}

function flashCurrentButton(button, successLabel = 'Copied') {
    if (!button) {
        return;
    }
    const originalHtml = button.innerHTML;
    button.innerHTML = `<i class="fas fa-check"></i> ${successLabel}`;
    setTimeout(() => {
        button.innerHTML = originalHtml;
    }, 1800);
}

function copyText(text, button, successLabel) {
    navigator.clipboard.writeText(text).then(() => {
        flashCurrentButton(button, successLabel);
        showToast('Copied to clipboard.', 'success', 1800);
    }).catch(() => {
        showToast('Clipboard access failed.', 'error');
    });
}

function copyCode() {
    copyText(animationState.outputs[animationState.activeView] || '', document.activeElement, 'Copied');
}

function copyAllAnimationOutputs() {
    const payload = [
        '/* CSS */',
        animationState.outputs.css,
        '',
        '/* Tailwind */',
        animationState.outputs.tailwind,
        '',
        '/* HTML */',
        animationState.outputs.html,
        '',
        '/* React */',
        animationState.outputs.react
    ].join('\n');

    copyText(payload, document.activeElement, 'Copied all');
}

function clamp(min, value, max) {
    return Math.min(Math.max(value, min), max);
}

function buildFluidClamp(minSize, maxSize, minViewport, maxViewport) {
    const slope = ((maxSize - minSize) / (maxViewport - minViewport)) * 100;
    const intercept = minSize - ((slope / 100) * minViewport);
    return `clamp(${minSize}px, ${intercept.toFixed(3)}px + ${slope.toFixed(3)}vw, ${maxSize}px)`;
}

function hexToRgb(hex) {
    const normalized = hex.replace('#', '');
    const value = normalized.length === 3
        ? normalized.split('').map((char) => char + char).join('')
        : normalized;
    const numeric = parseInt(value, 16);

    return {
        r: (numeric >> 16) & 255,
        g: (numeric >> 8) & 255,
        b: numeric & 255
    };
}

function rgbToHsl({ r, g, b }) {
    const red = r / 255;
    const green = g / 255;
    const blue = b / 255;
    const max = Math.max(red, green, blue);
    const min = Math.min(red, green, blue);
    let h;
    let s;
    const l = (max + min) / 2;

    if (max === min) {
        h = 0;
        s = 0;
    } else {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case red:
                h = (green - blue) / d + (green < blue ? 6 : 0);
                break;
            case green:
                h = (blue - red) / d + 2;
                break;
            default:
                h = (red - green) / d + 4;
                break;
        }
        h /= 6;
    }

    return {
        h: Math.round(h * 360),
        s: Math.round(s * 100),
        l: Math.round(l * 100)
    };
}

function rgbaString(hex, opacity) {
    const rgb = hexToRgb(hex);
    return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${opacity})`;
}

function updateFrontendLab() {
    const minSize = Number(frontendElements.fluidMinSize.value);
    const maxSize = Math.max(minSize, Number(frontendElements.fluidMaxSize.value));
    const minViewport = Number(frontendElements.fluidMinViewport.value);
    const maxViewport = Math.max(minViewport + 1, Number(frontendElements.fluidMaxViewport.value));
    const lineHeight = Number(frontendElements.fluidLineHeight.value);
    const fontWeight = Number(frontendElements.fluidWeight.value);
    const shadowX = Number(frontendElements.shadowX.value);
    const shadowY = Number(frontendElements.shadowY.value);
    const shadowBlur = Number(frontendElements.shadowBlur.value);
    const shadowSpread = Number(frontendElements.shadowSpread.value);
    const shadowOpacity = clamp(0, Number(frontendElements.shadowOpacity.value), 1);
    const shadowColor = frontendElements.shadowColor.value;
    const shadowInset = frontendElements.shadowInset.checked;

    const fluidClamp = buildFluidClamp(minSize, maxSize, minViewport, maxViewport);
    const shadowValue = `${shadowInset ? 'inset ' : ''}${shadowX}px ${shadowY}px ${shadowBlur}px ${shadowSpread}px ${rgbaString(shadowColor, shadowOpacity)}`;

    frontendElements.fluidPreviewHeading.style.fontSize = fluidClamp;
    frontendElements.fluidPreviewHeading.style.lineHeight = String(lineHeight);
    frontendElements.fluidPreviewHeading.style.fontWeight = String(fontWeight);
    frontendElements.shadowPreviewCard.style.boxShadow = shadowValue;

    frontendState.outputs = {
        css: `:root {\n    --type-display: ${fluidClamp};\n    --type-display-line-height: ${lineHeight};\n    --type-display-weight: ${fontWeight};\n    --shadow-panel: ${shadowValue};\n}\n\n.display-heading {\n    font-size: var(--type-display);\n    line-height: var(--type-display-line-height);\n    font-weight: var(--type-display-weight);\n}\n\n.panel-surface {\n    box-shadow: var(--shadow-panel);\n}`,
        tailwind: `<h2 class="text-[${fluidClamp}] leading-[${lineHeight}] font-[${fontWeight}]">\n  Toolkit-ready fluid typography\n</h2>\n\n<div class="shadow-[${shadowValue.replace(/ /g, '_')}] border border-black/10 bg-white p-6">\n  Card surface\n</div>`,
        tokens: `export const designTokens = {\n  typography: {\n    display: {\n      size: '${fluidClamp}',\n      lineHeight: ${lineHeight},\n      weight: ${fontWeight}\n    }\n  },\n  shadows: {\n    panel: '${shadowValue}'\n  }\n};`
    };

    renderFrontendOutput();
}

function renderFrontendOutput() {
    const labels = {
        css: 'Fluid type and shadow styles in plain CSS.',
        tailwind: 'Tailwind-ready utilities for headline and card surfaces.',
        tokens: 'Serializable design tokens for a component library.'
    };

    frontendElements.frontendCodeOutput.textContent = frontendState.outputs[frontendState.activeView] || '';
    frontendElements.frontendOutputMeta.textContent = labels[frontendState.activeView];
}

function setFrontendCodeView(view, trigger) {
    frontendState.activeView = view;
    document.querySelectorAll('#frontend-lab .code-tab').forEach((button) => {
        button.classList.remove('active');
    });
    if (trigger) {
        trigger.classList.add('active');
    }
    renderFrontendOutput();
}

function copyFrontendCode() {
    copyText(frontendState.outputs[frontendState.activeView] || '', document.activeElement, 'Copied');
}

function relativeLuminance(hex) {
    const { r, g, b } = hexToRgb(hex);
    const channels = [r, g, b].map((value) => {
        const channel = value / 255;
        return channel <= 0.03928
            ? channel / 12.92
            : ((channel + 0.055) / 1.055) ** 2.4;
    });

    return (0.2126 * channels[0]) + (0.7152 * channels[1]) + (0.0722 * channels[2]);
}

function contrastRatio(foreground, background) {
    const luminanceA = relativeLuminance(foreground);
    const luminanceB = relativeLuminance(background);
    const lightest = Math.max(luminanceA, luminanceB);
    const darkest = Math.min(luminanceA, luminanceB);
    return (lightest + 0.05) / (darkest + 0.05);
}

function syncLinkedColorInputs(colorInput, textInput) {
    colorInput.addEventListener('input', () => {
        textInput.value = colorInput.value.toUpperCase();
        syncColorTools();
    });

    textInput.addEventListener('input', () => {
        const nextValue = textInput.value.trim();
        if (/^#[0-9A-Fa-f]{6}$/.test(nextValue)) {
            colorInput.value = nextValue;
            syncColorTools();
        }
    });
}

function syncColorTools() {
    const foreground = colorElements.contrastForeground.value;
    const background = colorElements.contrastBackground.value;
    const accent = colorElements.contrastAccent.value;
    const sampleText = colorElements.contrastSampleText.value || 'Accessible interface text';
    const ratio = contrastRatio(foreground, background);
    const normalPass = ratio >= 4.5;
    const largePass = ratio >= 3;
    const statusText = normalPass ? 'AA Normal Pass' : (largePass ? 'AA Large Pass' : 'Needs work');

    colorElements.contrastPreview.style.backgroundColor = background;
    colorElements.contrastPreview.style.color = foreground;
    colorElements.contrastPreviewHeading.textContent = sampleText;
    colorElements.contrastPreviewBody.textContent = `Foreground ${foreground.toUpperCase()} on ${background.toUpperCase()} with accent ${accent.toUpperCase()}.`;
    document.querySelector('.accent-demo-btn').style.backgroundColor = accent;
    document.querySelector('.accent-demo-btn').style.borderColor = accent;
    document.querySelector('.accent-demo-btn').style.color = contrastRatio(accent, '#ffffff') >= 4.5 ? '#ffffff' : '#111111';

    colorElements.contrastStatusBadge.textContent = statusText;
    colorElements.contrastRatioValue.textContent = ratio.toFixed(2);
    colorElements.contrastNormalStatus.textContent = normalPass ? 'Pass' : 'Fail';
    colorElements.contrastLargeStatus.textContent = largePass ? 'Pass' : 'Fail';

    const foregroundRgb = hexToRgb(foreground);
    const backgroundRgb = hexToRgb(background);
    const accentRgb = hexToRgb(accent);
    const foregroundHsl = rgbToHsl(foregroundRgb);
    const backgroundHsl = rgbToHsl(backgroundRgb);
    const accentHsl = rgbToHsl(accentRgb);

    colorState.outputs = {
        tokens: `:root {\n    --color-text: ${foreground};\n    --color-surface: ${background};\n    --color-accent: ${accent};\n}`,
        formats: `Foreground\n  HEX: ${foreground}\n  RGB: ${foregroundRgb.r}, ${foregroundRgb.g}, ${foregroundRgb.b}\n  HSL: ${foregroundHsl.h} ${foregroundHsl.s}% ${foregroundHsl.l}%\n\nBackground\n  HEX: ${background}\n  RGB: ${backgroundRgb.r}, ${backgroundRgb.g}, ${backgroundRgb.b}\n  HSL: ${backgroundHsl.h} ${backgroundHsl.s}% ${backgroundHsl.l}%\n\nAccent\n  HEX: ${accent}\n  RGB: ${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}\n  HSL: ${accentHsl.h} ${accentHsl.s}% ${accentHsl.l}%\n\nContrast ratio: ${ratio.toFixed(2)}:1`,
        tailwind: `export const theme = {\n  colors: {\n    text: '${foreground}',\n    surface: '${background}',\n    accent: '${accent}'\n  }\n};\n\n/* usage */\n<div className="bg-surface text-text">\n  <button className="bg-accent text-white">Accent Action</button>\n</div>`
    };

    renderColorOutput();
}

function renderColorOutput() {
    const labels = {
        tokens: 'CSS variable tokens for your palette.',
        formats: 'Hex, RGB, HSL, and contrast values for handoff.',
        tailwind: 'Theme token scaffold for a Tailwind config.'
    };

    colorElements.colorCodeOutput.textContent = colorState.outputs[colorState.activeView] || '';
    colorElements.colorOutputMeta.textContent = labels[colorState.activeView];
}

function setColorCodeView(view, trigger) {
    colorState.activeView = view;
    document.querySelectorAll('#color-tools .code-tab').forEach((button) => {
        button.classList.remove('active');
    });
    if (trigger) {
        trigger.classList.add('active');
    }
    renderColorOutput();
}

function copyColorCode() {
    copyText(colorState.outputs[colorState.activeView] || '', document.activeElement, 'Copied');
}

function getPageSpeedApiKey() {
    const field = document.getElementById('pagespeedApiKey');
    return field ? field.value.trim() : '';
}

function syncPageSpeedApiKey() {
    const field = document.getElementById('pagespeedApiKey');
    if (!field) {
        return;
    }
    const storedKey = window.localStorage.getItem(PAGE_SPEED_STORAGE_KEY);
    if (storedKey) {
        field.value = storedKey;
    }
    field.addEventListener('input', () => {
        window.localStorage.setItem(PAGE_SPEED_STORAGE_KEY, field.value.trim());
    });
}

async function testRealWebsite(url) {
    if (loadTestCancelled) return null;

    try {
        let testUrl = url.trim();
        if (!testUrl.startsWith('http://') && !testUrl.startsWith('https://')) {
            testUrl = `https://${testUrl}`;
        }

        try {
            new URL(testUrl);
        } catch (error) {
            showToast('Invalid URL format. Please enter a valid website address.', 'error', 4000);
            return null;
        }

        showToast('Testing website. This may take 30 to 60 seconds.', 'info', 3000);

        const apiKey = getPageSpeedApiKey();
        const baseUrl = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(testUrl)}&category=performance&category=accessibility&category=best-practices&category=seo`;
        const apiUrl = apiKey ? `${baseUrl}&key=${apiKey}` : baseUrl;
        const response = await fetch(apiUrl);

        if (!response.ok) {
            if (response.status === 404 || response.status === 400) {
                showToast('Website not found or unreachable. Please check the URL.', 'error', 4000);
                return null;
            }
            throw new Error(`API returned ${response.status}`);
        }

        const data = await response.json();
        if (loadTestCancelled) return null;

        const lighthouse = data.lighthouseResult;
        const audits = lighthouse.audits;
        const coreWebVitals = {
            fcp: audits['first-contentful-paint']?.numericValue || 0,
            lcp: audits['largest-contentful-paint']?.numericValue || 0,
            tbt: audits['total-blocking-time']?.numericValue || 0,
            cls: audits['cumulative-layout-shift']?.numericValue || 0,
            si: audits['speed-index']?.numericValue || 0,
            tti: audits['interactive']?.numericValue || 0
        };

        const ttfb = Math.round(audits['server-response-time']?.numericValue || 0);
        const fcp = Math.round(coreWebVitals.fcp || 0);
        const lcp = Math.round(coreWebVitals.lcp || 0);
        const tti = Math.round(coreWebVitals.tti || 0);

        const timings = {
            dns: Math.round(ttfb * 0.08),
            tcp: Math.round(ttfb * 0.12),
            ttfb,
            html: Math.max(0, Math.round((fcp - ttfb) * 0.4)),
            parse: Math.max(0, Math.round(fcp - ttfb - ((fcp - ttfb) * 0.4))),
            dcl: fcp,
            resources: Math.max(0, Math.round(lcp - fcp)),
            load: tti,
            total: tti
        };

        const resourceSummary = lighthouse.audits['resource-summary']?.details?.items || [];
        const resources = [];
        let totalWeight = 0;

        resourceSummary.forEach((item) => {
            const type = item.resourceType || 'other';
            const size = Math.round((item.transferSize || 0) / 1024);
            const count = item.requestCount || 0;
            totalWeight += size;

            for (let index = 0; index < Math.min(count, 3); index += 1) {
                resources.push({
                    name: `${type}-${index}`,
                    type: type.toUpperCase(),
                    size: count ? Math.round(size / count) : size,
                    downloadTime: count ? Math.round(timings.resources / count) : timings.resources,
                    startTime: count ? Math.round(timings.dcl + ((index * timings.resources) / count)) : timings.dcl,
                    endTime: count ? Math.round(timings.dcl + (((index + 1) * timings.resources) / count)) : timings.dcl + timings.resources
                });
            }
        });

        const categories = lighthouse.categories;
        const performanceScore = Math.round((categories.performance?.score || 0) * 100);
        const bestPracticesScore = Math.round((categories['best-practices']?.score || 0) * 100);
        const accessibilityScore = Math.round((categories.accessibility?.score || 0) * 100);
        const seoScore = Math.round((categories.seo?.score || 0) * 100);

        return {
            url: testUrl,
            performanceScore,
            bestPracticesScore,
            accessibilityScore,
            seoScore,
            timings,
            resources,
            totalResources: resourceSummary.reduce((sum, item) => sum + (item.requestCount || 0), 0),
            totalSize: totalWeight,
            ttfb,
            fcp,
            lcp,
            tbt: Math.round(coreWebVitals.tbt),
            cls: Number(coreWebVitals.cls.toFixed(2)),
            domSize: audits['dom-size']?.numericValue || 0,
            domDepth: audits['dom-size']?.details?.items?.[0]?.value?.value || 0,
            compression: audits['uses-text-compression']?.score === 1 ? 'Enabled' : 'Opportunity found',
            cachePolicy: audits['uses-long-cache-ttl']?.score === 1 ? 'Optimized' : 'Review cache headers',
            imageFormats: audits['modern-image-formats']?.score === 1 ? 'Modern formats detected' : 'Legacy formats detected',
            httpsUsage: audits['is-on-https']?.score === 1 ? 'Secure' : 'Needs HTTPS',
            recommendations: generateRecommendations({
                performanceScore,
                ttfb,
                lcp,
                tbt: Math.round(coreWebVitals.tbt),
                totalSize: totalWeight,
                totalResources: resourceSummary.reduce((sum, item) => sum + (item.requestCount || 0), 0)
            })
        };
    } catch (error) {
        showToast(`PageSpeed request failed: ${error.message}`, 'error', 5000);
        return null;
    }
}

async function runLoadTest() {
    const urlField = document.getElementById('siteUrl');
    const runCountField = document.getElementById('runCount');
    const testButton = document.getElementById('runTestBtn');
    const cancelButton = document.getElementById('cancelBtn');
    const resultsContainer = document.getElementById('resultsPanel');
    const multiRunStats = document.getElementById('multiRunStats');

    if (loadTestRunning) {
        return;
    }

    const url = urlField.value.trim();
    if (!url) {
        showToast('Please enter a website URL to test.', 'warning');
        return;
    }

    loadTestRunning = true;
    loadTestCancelled = false;
    allRunResults = [];
    testButton.disabled = true;
    cancelButton.style.display = 'inline-flex';
    resultsContainer.style.display = 'none';
    multiRunStats.style.display = 'none';

    const totalRuns = Math.max(1, Number(runCountField.value));

    for (let runIndex = 0; runIndex < totalRuns; runIndex += 1) {
        if (loadTestCancelled) {
            break;
        }

        const result = await testRealWebsite(url);
        if (result) {
            allRunResults.push(result);
            displayResults(result);
        }
    }

    resultsContainer.style.display = allRunResults.length ? 'block' : 'none';

    if (allRunResults.length > 1) {
        const totalTimes = allRunResults.map((result) => result.timings.total);
        const average = Math.round(totalTimes.reduce((sum, value) => sum + value, 0) / totalTimes.length);
        document.getElementById('statsAvg').textContent = `${average}ms`;
        document.getElementById('statsMin').textContent = `${Math.min(...totalTimes)}ms`;
        document.getElementById('statsMax').textContent = `${Math.max(...totalTimes)}ms`;
        multiRunStats.style.display = 'block';
    }

    loadTestRunning = false;
    testButton.disabled = false;
    cancelButton.style.display = 'none';
}

function cancelLoadTest() {
    loadTestCancelled = true;
    showToast('Load test cancelled.', 'warning');
}

function setMetric(id, value) {
    const element = document.getElementById(id);
    if (element) {
        element.textContent = value;
    }
}

function displayResults(results) {
    const resultsContainer = document.getElementById('resultsPanel');
    resultsContainer.style.display = 'block';

    setMetric('scorePerformance', String(results.performanceScore));
    setMetric('scoreBestPractices', String(results.bestPracticesScore));
    setMetric('scoreAccessibility', String(results.accessibilityScore));
    setMetric('scoreSEO', String(results.seoScore));
    setMetric('lighthouseScore', String(results.performanceScore));
    setMetric('performanceGrade', results.performanceScore >= 90 ? 'Excellent' : results.performanceScore >= 75 ? 'Good' : results.performanceScore >= 50 ? 'Fair' : 'Needs Work');
    setMetric(
        'gradeDescription',
        results.performanceScore >= 90
            ? 'This site is performing at a strong production baseline.'
            : 'Focus on the recommendations below to improve real-world experience.'
    );
    setMetric('metricTTFB', `${results.ttfb}ms`);
    setMetric('metricFCP', `${(results.fcp / 1000).toFixed(2)}s`);
    setMetric('metricLCP', `${(results.lcp / 1000).toFixed(2)}s`);
    setMetric('metricTBT', `${results.tbt}ms`);
    setMetric('metricCLS', results.cls.toFixed(2));
    setMetric('metricSI', `${(results.timings.resources / 1000).toFixed(2)}s`);
    setMetric('metricTTI', `${(results.timings.total / 1000).toFixed(2)}s`);
    setMetric('metricFMP', `${(results.fcp / 1000).toFixed(2)}s`);
    setMetric('metricMaxPotentialFID', `${results.tbt}ms`);
    setMetric('metricResources', String(results.totalResources));
    setMetric('metricWeight', `${results.totalSize}KB`);
    setMetric('metricDOMSize', String(results.domSize));
    setMetric('metricDOMDepth', String(results.domDepth));
    setMetric('infoTextCompression', results.compression);
    setMetric('infoCachePolicy', results.cachePolicy);
    setMetric('infoImageFormats', results.imageFormats);
    setMetric('infoHTTPS', results.httpsUsage);

    const scoreCircle = document.getElementById('scoreCircle');
    const scoreValue = document.getElementById('scoreValue');
    const scoreGrade = document.getElementById('scoreGrade');
    scoreCircle.style.setProperty('--score', results.performanceScore);
    scoreValue.textContent = String(results.performanceScore);
    scoreGrade.textContent = results.performanceScore >= 90 ? 'Excellent' : results.performanceScore >= 75 ? 'Good' : results.performanceScore >= 50 ? 'Fair' : 'Needs Work';

    setMetric('scoreLoadTime', `${results.timings.total}ms`);
    setMetric('scoreTTFB', `${results.ttfb}ms`);
    setMetric('scoreWeight', `${results.totalSize}KB`);
    setMetric('scoreResources', String(results.totalResources));

    document.getElementById('performanceScore').style.display = 'block';
    setMetricBadge('badgeFCP', results.fcp <= 1800);
    setMetricBadge('badgeLCP', results.lcp <= 2500);
    setMetricBadge('badgeTBT', results.tbt <= 200);
    setMetricBadge('badgeCLS', results.cls <= 0.1);
    setMetricBadge('badgeSI', results.timings.resources <= 3400);
    setMetricBadge('badgeTTI', results.timings.total <= 3800);

    const recommendationsList = document.getElementById('recommendationsList');
    recommendationsList.innerHTML = results.recommendations.map((recommendation) => `
        <div class="recommendation-item priority-${recommendation.priority}">
            <div class="recommendation-icon"><i class="fas ${recommendation.icon}"></i></div>
            <div class="recommendation-content">
                <div class="recommendation-title">${recommendation.title}</div>
                <div class="recommendation-description">${recommendation.description}</div>
            </div>
        </div>
    `).join('');
    document.getElementById('recommendations').style.display = 'block';
}

function setMetricBadge(id, pass) {
    const badge = document.getElementById(id);
    if (!badge) {
        return;
    }

    badge.className = `metric-badge ${pass ? 'good' : 'needs-improvement'}`;
    badge.textContent = pass ? 'Good' : 'Needs Work';
}

function generateRecommendations(result) {
    const recommendations = [];

    if (result.ttfb > 800) {
        recommendations.push({
            priority: 'high',
            icon: 'fa-server',
            title: 'Reduce server response time',
            description: 'TTFB is high. Review hosting, database queries, and caching at the edge.'
        });
    }

    if (result.lcp > 2500) {
        recommendations.push({
            priority: 'high',
            icon: 'fa-image',
            title: 'Improve largest contentful paint',
            description: 'Optimize hero media, preload key assets, and reduce render-blocking CSS or JavaScript.'
        });
    }

    if (result.tbt > 300) {
        recommendations.push({
            priority: 'medium',
            icon: 'fa-code',
            title: 'Break up long JavaScript tasks',
            description: 'Heavy main-thread work is delaying interactivity. Reduce bundle cost or defer non-critical scripts.'
        });
    }

    if (result.totalSize > 2500) {
        recommendations.push({
            priority: 'medium',
            icon: 'fa-weight-hanging',
            title: 'Reduce total transfer size',
            description: 'Compress large assets, ship modern image formats, and remove unused dependencies.'
        });
    }

    if (result.totalResources > 120) {
        recommendations.push({
            priority: 'low',
            icon: 'fa-layer-group',
            title: 'Trim request count',
            description: 'Bundle assets where possible and remove third-party scripts that do not add enough value.'
        });
    }

    if (!recommendations.length) {
        recommendations.push({
            priority: 'low',
            icon: 'fa-circle-check',
            title: 'Solid baseline',
            description: 'This site is already performing well. Focus on monitoring regressions and keeping assets lean.'
        });
    }

    return recommendations;
}

function copyResults() {
    if (!allRunResults.length) {
        showToast('Run a performance test first.', 'warning');
        return;
    }

    const latest = allRunResults[allRunResults.length - 1];
    const summary = [
        `URL: ${latest.url}`,
        `Performance Score: ${latest.performanceScore}`,
        `TTFB: ${latest.ttfb}ms`,
        `FCP: ${latest.fcp}ms`,
        `LCP: ${latest.lcp}ms`,
        `TBT: ${latest.tbt}ms`,
        `CLS: ${latest.cls}`,
        `Transfer Size: ${latest.totalSize}KB`,
        `Resources: ${latest.totalResources}`
    ].join('\n');

    copyText(summary, document.activeElement, 'Copied');
}

function exportReport() {
    if (!allRunResults.length) {
        showToast('Run a performance test first.', 'warning');
        return;
    }

    const latest = allRunResults[allRunResults.length - 1];
    const report = {
        createdAt: new Date().toISOString(),
        result: latest
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'toolkit-performance-report.json';
    link.click();
    URL.revokeObjectURL(url);
    showToast('Performance report exported.', 'success');
}

function explainTimeline() {
    if (!allRunResults.length) {
        showToast('Run a performance test first.', 'warning');
        return;
    }

    const latest = allRunResults[allRunResults.length - 1];
    const timings = latest.timings;
    const steps = [
        { number: 1, title: 'DNS Lookup', time: `${timings.dns}ms`, description: 'The browser resolves the domain to an IP address.' },
        { number: 2, title: 'TCP Connection', time: `${timings.tcp}ms`, description: 'A network connection is created to the server.' },
        { number: 3, title: 'Server Response', time: `${timings.ttfb}ms`, description: 'The server returns the first byte of HTML.' },
        { number: 4, title: 'Parse & First Paint', time: `${timings.dcl}ms`, description: 'The browser parses HTML and paints the first meaningful content.' },
        { number: 5, title: 'Largest Contentful Paint', time: `${timings.resources + timings.dcl}ms`, description: 'The largest visible element finishes rendering.' },
        { number: 6, title: 'Interactive', time: `${timings.total}ms`, description: 'The page becomes responsive to user input.' }
    ];

    document.getElementById('timelineContent').innerHTML = steps.map((step) => `
        <div class="timeline-step">
            <div class="timeline-number">${step.number}</div>
            <div class="timeline-content">
                <div class="timeline-title">${step.title}</div>
                <div class="timeline-time">${step.time}</div>
                <div class="timeline-description">${step.description}</div>
            </div>
        </div>
    `).join('');
    document.getElementById('modalTotalTime').textContent = `${timings.total}ms`;
    openModal();
}

function openModal() {
    const modal = document.getElementById('timelineModal');
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal(event) {
    if (!event || event.target.classList.contains('modal-overlay')) {
        const modal = document.getElementById('timelineModal');
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

document.addEventListener('keydown', (keyboardEvent) => {
    if (keyboardEvent.key === 'Escape') {
        const modal = document.getElementById('timelineModal');
        if (modal && modal.classList.contains('active')) {
            closeModal();
        }
    }
});

function applyPreset(foreground, background) {
    document.getElementById('fgColor').value = foreground;
    document.getElementById('fgColorText').value = foreground;
    document.getElementById('bgColor').value = background;
    document.getElementById('bgColorText').value = background;
    if (currentQRCode) {
        generateQR();
    }
}

function handleLogoUpload(uploadEvent) {
    const file = uploadEvent.target.files[0];
    if (!file) {
        return;
    }

    const reader = new FileReader();
    reader.onload = (loadEvent) => {
        uploadedLogo = loadEvent.target.result;
        document.getElementById('logoFileName').textContent = file.name;
        document.getElementById('logoPreviewImg').src = uploadedLogo;
        document.getElementById('logoPreview').style.display = 'block';
        if (currentQRCode) {
            generateQR();
        }
    };
    reader.readAsDataURL(file);
}

function removeLogo() {
    uploadedLogo = null;
    document.getElementById('logoUpload').value = '';
    document.getElementById('logoFileName').textContent = 'No file chosen';
    document.getElementById('logoPreview').style.display = 'none';
    if (currentQRCode) {
        generateQR();
    }
}

function generateQR() {
    const urlInput = document.getElementById('urlInput').value.trim();
    const fgColor = document.getElementById('fgColor').value;
    const bgColor = document.getElementById('bgColor').value;
    const qrSize = Number(document.getElementById('qrSize').value);
    const errorLevel = document.getElementById('errorCorrection').value;

    if (!urlInput) {
        showToast('Please enter a URL or text.', 'warning');
        return;
    }

    const qrDisplay = document.getElementById('qrDisplay');
    qrDisplay.innerHTML = '';
    const qrContainer = document.createElement('div');
    qrContainer.id = 'qrcode';
    qrDisplay.appendChild(qrContainer);

    const correctLevelMap = {
        L: QRCode.CorrectLevel.L,
        M: QRCode.CorrectLevel.M,
        Q: QRCode.CorrectLevel.Q,
        H: QRCode.CorrectLevel.H
    };

    currentQRCode = new QRCode(qrContainer, {
        text: urlInput,
        width: qrSize,
        height: qrSize,
        colorDark: fgColor,
        colorLight: bgColor,
        correctLevel: correctLevelMap[errorLevel] || QRCode.CorrectLevel.M
    });

    if (uploadedLogo) {
        waitForCanvas(qrContainer, qrSize);
    }

    showToast('QR code generated successfully.', 'success');
}

function waitForCanvas(container, qrSize) {
    const existingCanvas = container.querySelector('canvas');
    if (existingCanvas) {
        addLogoToQR(container, qrSize);
        return;
    }

    const observer = new MutationObserver(() => {
        const canvas = container.querySelector('canvas');
        if (canvas) {
            observer.disconnect();
            setTimeout(() => addLogoToQR(container, qrSize), 50);
        }
    });

    observer.observe(container, { childList: true, subtree: true });
    setTimeout(() => {
        observer.disconnect();
        const canvas = container.querySelector('canvas');
        if (canvas) {
            addLogoToQR(container, qrSize);
        }
    }, 2000);
}

function addLogoToQR(container, qrSize) {
    const canvas = container.querySelector('canvas');
    if (!canvas || !uploadedLogo) {
        return;
    }

    const ctx = canvas.getContext('2d');
    const logoImg = new Image();

    logoImg.onload = () => {
        const logoSize = qrSize * 0.2;
        const x = (qrSize - logoSize) / 2;
        const y = (qrSize - logoSize) / 2;
        const padding = 8;

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x - padding, y - padding, logoSize + (padding * 2), logoSize + (padding * 2));
        ctx.drawImage(logoImg, x, y, logoSize, logoSize);
    };

    logoImg.src = uploadedLogo;
}

function downloadQR(format = 'png') {
    if (!currentQRCode) {
        showToast('Please generate a QR code first.', 'warning');
        return;
    }

    const qrElement = document.getElementById('qrcode');
    const canvas = qrElement.querySelector('canvas');
    if (!canvas) {
        showToast('QR code not found.', 'error');
        return;
    }

    if (format === 'svg') {
        downloadQRSVG(canvas);
    } else {
        downloadQRPNG(canvas);
    }
}

function downloadQRPNG(canvas) {
    const url = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = 'qrcode.png';
    link.href = url;
    link.click();
    showToast('QR Code PNG downloaded.', 'success');
}

function downloadQRSVG(canvas) {
    const size = canvas.width;
    const ctx = canvas.getContext('2d');
    const imageData = ctx.getImageData(0, 0, size, size);
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">`;

    for (let y = 0; y < size; y += 1) {
        for (let x = 0; x < size; x += 1) {
            const index = (y * size + x) * 4;
            const r = imageData.data[index];
            const g = imageData.data[index + 1];
            const b = imageData.data[index + 2];

            if (r < 128) {
                svg += `<rect x="${x}" y="${y}" width="1" height="1" fill="rgb(${r},${g},${b})"/>`;
            }
        }
    }

    svg += '</svg>';
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = 'qrcode.svg';
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
    showToast('QR Code SVG downloaded.', 'success');
}

function updateLengthValue() {
    const length = document.getElementById('genLength').value;
    document.getElementById('genLengthValue').textContent = length;
}

function generatePassword() {
    const length = Number(document.getElementById('genLength').value);
    const useUppercase = document.getElementById('genUppercase').checked;
    const useLowercase = document.getElementById('genLowercase').checked;
    const useNumbers = document.getElementById('genNumbers').checked;
    const useSymbols = document.getElementById('genSymbols').checked;

    if (!useUppercase && !useLowercase && !useNumbers && !useSymbols) {
        showToast('Please select at least one character type.', 'warning');
        return;
    }

    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const numbers = '0123456789';
    const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';
    let charset = '';
    let password = '';

    if (useUppercase) charset += uppercase;
    if (useLowercase) charset += lowercase;
    if (useNumbers) charset += numbers;
    if (useSymbols) charset += symbols;

    if (useUppercase) password += uppercase[Math.floor(Math.random() * uppercase.length)];
    if (useLowercase) password += lowercase[Math.floor(Math.random() * lowercase.length)];
    if (useNumbers) password += numbers[Math.floor(Math.random() * numbers.length)];
    if (useSymbols) password += symbols[Math.floor(Math.random() * symbols.length)];

    for (let index = password.length; index < length; index += 1) {
        password += charset[Math.floor(Math.random() * charset.length)];
    }

    password = password.split('').sort(() => Math.random() - 0.5).join('');
    passwordInput.value = password;
    isPasswordVisible = true;
    passwordInput.type = 'text';
    document.getElementById('toggleIcon').className = 'fas fa-eye';

    checkPassword();
    addToHistory(password);
    showToast('Password generated successfully.', 'success');
}

function generatePassphrase() {
    const words = [
        'crystal', 'mountain', 'river', 'sunset', 'thunder', 'forest', 'ocean', 'phoenix',
        'dragon', 'mystic', 'shadow', 'breeze', 'silver', 'golden', 'storm', 'tiger',
        'eagle', 'winter', 'spring', 'summer', 'autumn', 'cosmic', 'nebula', 'galaxy',
        'quantum', 'neural', 'cipher', 'matrix', 'vector', 'plasma', 'fusion', 'zenith',
        'eclipse', 'aurora', 'meteor', 'comet', 'vortex', 'infinity', 'destiny', 'harmony'
    ];

    const selectedWords = [];
    for (let index = 0; index < 4; index += 1) {
        const word = words[Math.floor(Math.random() * words.length)];
        selectedWords.push(word.charAt(0).toUpperCase() + word.slice(1));
    }

    const number = Math.floor(Math.random() * 100);
    const result = `${selectedWords.join('-')}-${number}`;
    passwordInput.value = result;
    isPasswordVisible = true;
    passwordInput.type = 'text';
    document.getElementById('toggleIcon').className = 'fas fa-eye';

    checkPassword();
    addToHistory(result);
    showToast('Passphrase generated successfully.', 'success');
}

function copyPassword() {
    const password = passwordInput.value;
    if (!password) {
        showToast('No password to copy.', 'warning');
        return;
    }

    copyText(password, document.querySelector('.copy-password'), 'Copied');
}

function addToHistory(password) {
    if (!passwordHistory.includes(password)) {
        passwordHistory.unshift(password);
        if (passwordHistory.length > 10) {
            passwordHistory.pop();
        }
    }
}

function togglePassword() {
    isPasswordVisible = !isPasswordVisible;
    passwordInput.type = isPasswordVisible ? 'text' : 'password';
    document.getElementById('toggleIcon').className = isPasswordVisible ? 'fas fa-eye' : 'fas fa-eye-slash';
}

function updateRequirement(id, isMet) {
    const element = document.getElementById(id);
    element.classList.toggle('met', isMet);
}

function updateStrengthMeter(score, length) {
    const strengthStatus = document.getElementById('strengthStatus');
    const bars = ['bar1', 'bar2', 'bar3', 'bar4', 'bar5'].map((id) => document.getElementById(id));
    bars.forEach((bar) => bar.classList.remove('filled'));
    strengthStatus.className = 'strength-status';

    if (!length) {
        strengthStatus.textContent = 'Not Set';
        return;
    }

    let level = 0;
    let label = 'Very Weak';
    let statusClass = 'weak';

    if (score < 20) {
        level = 1;
    } else if (score < 40) {
        level = 2;
        label = 'Weak';
    } else if (score < 60) {
        level = 3;
        label = 'Fair';
        statusClass = 'fair';
    } else if (score < 80) {
        level = 4;
        label = 'Good';
        statusClass = 'good';
    } else if (score < 90) {
        level = 5;
        label = 'Strong';
        statusClass = 'strong';
    } else {
        level = 5;
        label = 'Very Strong';
        statusClass = 'very-strong';
    }

    for (let index = 0; index < level; index += 1) {
        bars[index].classList.add('filled');
    }

    strengthStatus.textContent = label;
    strengthStatus.classList.add(statusClass);
}

function checkPassword() {
    const password = passwordInput.value;
    const length = password.length;
    const hasLowercase = /[a-z]/.test(password);
    const hasUppercase = /[A-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>/?]/.test(password);
    const isLongEnough = length >= 8;

    updateRequirement('reqLength', isLongEnough);
    updateRequirement('reqLowercase', hasLowercase);
    updateRequirement('reqUppercase', hasUppercase);
    updateRequirement('reqNumber', hasNumber);
    updateRequirement('reqSpecial', hasSpecial);

    let score = 0;
    if (length > 0) score += Math.min(length * 4, 40);
    if (hasLowercase) score += 10;
    if (hasUppercase) score += 10;
    if (hasNumber) score += 10;
    if (hasSpecial) score += 15;
    if (length >= 12) score += 10;
    if (hasLowercase && hasUppercase && hasNumber && hasSpecial) score += 15;
    score = Math.min(score, 100);

    let charTypes = 0;
    if (hasLowercase) charTypes += 1;
    if (hasUppercase) charTypes += 1;
    if (hasNumber) charTypes += 1;
    if (hasSpecial) charTypes += 1;

    setMetric('lengthValue', String(length));
    setMetric('typesValue', String(charTypes));
    setMetric('scoreValue', String(score));

    document.querySelectorAll('.stat-item')[0].classList.toggle('active', isLongEnough);
    document.querySelectorAll('.stat-item')[1].classList.toggle('active', charTypes >= 3);
    document.querySelectorAll('.stat-item')[2].classList.toggle('active', score >= 60);

    updateStrengthMeter(score, length);
}

function bindAnimationInputs() {
    Object.values(animationElements).forEach((element) => {
        if (element instanceof HTMLElement && ['INPUT', 'SELECT'].includes(element.tagName)) {
            element.addEventListener('input', updateAnimation);
            element.addEventListener('change', updateAnimation);
        }
    });
}

function bindFrontendInputs() {
    Object.values(frontendElements).forEach((element) => {
        if (element instanceof HTMLElement && ['INPUT', 'SELECT'].includes(element.tagName)) {
            element.addEventListener('input', updateFrontendLab);
            element.addEventListener('change', updateFrontendLab);
        }
    });
}

function initColorTools() {
    syncLinkedColorInputs(colorElements.contrastForeground, colorElements.contrastForegroundText);
    syncLinkedColorInputs(colorElements.contrastBackground, colorElements.contrastBackgroundText);
    syncLinkedColorInputs(colorElements.contrastAccent, colorElements.contrastAccentText);
    colorElements.contrastSampleText.addEventListener('input', syncColorTools);
}

function initQRCodeInputs() {
    document.getElementById('fgColor').addEventListener('input', (inputEvent) => {
        document.getElementById('fgColorText').value = inputEvent.target.value;
    });
    document.getElementById('fgColorText').addEventListener('input', (inputEvent) => {
        if (/^#[0-9A-F]{6}$/i.test(inputEvent.target.value)) {
            document.getElementById('fgColor').value = inputEvent.target.value;
        }
    });
    document.getElementById('bgColor').addEventListener('input', (inputEvent) => {
        document.getElementById('bgColorText').value = inputEvent.target.value;
    });
    document.getElementById('bgColorText').addEventListener('input', (inputEvent) => {
        if (/^#[0-9A-F]{6}$/i.test(inputEvent.target.value)) {
            document.getElementById('bgColor').value = inputEvent.target.value;
        }
    });
    document.getElementById('urlInput').addEventListener('keypress', (keyboardEvent) => {
        if (keyboardEvent.key === 'Enter') {
            generateQR();
        }
    });
}

function initPasswordTool() {
    passwordInput.addEventListener('input', checkPassword);
    checkPassword();
}

function init() {
    bindAnimationInputs();
    bindFrontendInputs();
    initColorTools();
    initQRCodeInputs();
    initPasswordTool();
    syncPageSpeedApiKey();
    updateAnimation();
    updateFrontendLab();
    syncColorTools();
}

init();

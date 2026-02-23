import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import type { Mode } from './App';
import type { ExecutionMethod } from './LandingPage';
import { SNIPPETS } from './snippets';

interface Props {
    mode: Mode;
    executionMethod: ExecutionMethod;
}

interface Chunk {
    type: 'user' | 'system' | 'load' | 'spin' | 'hex' | 'prompt' | 'color' | 'login' | 'danger' | 'decrypt' | 'alert' | 'countdown' | 'glitch' | 'fileview' | 'progress_multi' | 'battlemap' | 'status' | 'os_copy' | 'profile';
    text: string;
    loadTarget?: number;
    loadDuration?: number;
    promptText?: string;
    promptAnswer?: string;
    colorValue?: string;
    loginUser?: string;
    loginPass?: string;
    dangerState?: boolean;
    // New chunk fields
    decryptTarget?: string;
    decryptDuration?: number;
    alertMessage?: string;
    alertDuration?: number;
    alertLevel?: 'info' | 'danger';
    countdownSeconds?: number;
    glitchDuration?: number;
    fileviewTitle?: string;
    fileviewLines?: string[];
    autoCloseDuration?: number;
    multiProgressItems?: { name: string; target: number }[];
    multiProgressDuration?: number;
    battlemapScenario?: string;
    battlemapDuration?: number;
    statusMessage?: string;
    statusLevel?: 'info' | 'danger' | 'normal';
    osCopyFiles?: string[];
    osCopyDuration?: number;
    profileName?: string;
    profileDetails?: string[];
    profileImage?: string;
}

export interface RenderSpan {
    text: string;
    color?: string;
}

const parseSnippet = (raw: string): Chunk[] => {
    const chunks: Chunk[] = [];
    let currentType: 'user' | 'system' = 'user';
    const parts = raw.split(/(%%USER%%|%%SYSTEM%%|%%LOAD:\d+:\d+%%|%%SPIN:\d+%%|%%HEX:\d+%%|%%PROMPT:[^:]+:[^%]+%%|%%COLOR:[^%]+%%|%%LOGIN:[^:]+:[^%]+%%|%%DANGER:[^%]+%%|%%DECRYPT:[^:]+:\d+%%|%%ALERT:(?:info:|danger:)?[^:]+:\d+%%|%%COUNTDOWN:\d+%%|%%GLITCH:\d+%%|%%FILEVIEW:[^%]+%%|%%PROGRESS_MULTI:[^%]+%%|%%BATTLEMAP:[^:]+:\d+%%|%%STATUS:(?:info:|danger:)?[^%]+%%|%%OS_COPY:[^%]+%%|%%PROFILE:[^%]+%%)/);

    for (const part of parts) {
        if (!part) continue;
        if (part === '%%USER%%') {
            currentType = 'user';
        } else if (part === '%%SYSTEM%%') {
            currentType = 'system';
        } else if (part.startsWith('%%LOAD:')) {
            const match = part.match(/%%LOAD:(\d+):(\d+)%%/);
            if (match) {
                chunks.push({ type: 'load', text: '', loadTarget: parseInt(match[1]), loadDuration: parseInt(match[2]) });
            }
        } else if (part.startsWith('%%SPIN:')) {
            const match = part.match(/%%SPIN:(\d+)%%/);
            if (match) {
                chunks.push({ type: 'spin', text: '', loadDuration: parseInt(match[1]) });
            }
        } else if (part.startsWith('%%HEX:')) {
            const match = part.match(/%%HEX:(\d+)%%/);
            if (match) {
                chunks.push({ type: 'hex', text: '', loadDuration: parseInt(match[1]) });
            }
        } else if (part.startsWith('%%PROMPT:')) {
            const match = part.match(/%%PROMPT:([^:]+):([^%]+)%%/);
            if (match) {
                chunks.push({ type: 'prompt', text: '', promptText: match[1], promptAnswer: match[2] });
            }
        } else if (part.startsWith('%%COLOR:')) {
            const match = part.match(/%%COLOR:([^%]+)%%/);
            if (match) {
                chunks.push({ type: 'color', text: '', colorValue: match[1] === 'reset' ? undefined : match[1] });
            }
        } else if (part.startsWith('%%LOGIN:')) {
            const match = part.match(/%%LOGIN:([^:]+):([^%]+)%%/);
            if (match) {
                chunks.push({ type: 'login', text: '', loginUser: match[1], loginPass: match[2] });
            }
        } else if (part.startsWith('%%DANGER:')) {
            const match = part.match(/%%DANGER:([^%]+)%%/);
            if (match) {
                chunks.push({ type: 'danger', text: '', dangerState: match[1] === 'START' });
            }
        } else if (part.startsWith('%%DECRYPT:')) {
            const match = part.match(/%%DECRYPT:([^:]+):(\d+)%%/);
            if (match) {
                chunks.push({ type: 'decrypt', text: '', decryptTarget: match[1], decryptDuration: parseInt(match[2]) });
            }
        } else if (part.startsWith('%%ALERT:')) {
            const match = part.match(/%%ALERT:(?:(info|danger):)?([^:]+):(\d+)%%/);
            if (match) {
                const level = match[1] === 'info' ? 'info' : 'danger';
                chunks.push({ type: 'alert', text: '', alertLevel: level as 'info' | 'danger', alertMessage: match[2], alertDuration: parseInt(match[3]) });
            }
        } else if (part.startsWith('%%COUNTDOWN:')) {
            const match = part.match(/%%COUNTDOWN:(\d+)%%/);
            if (match) {
                chunks.push({ type: 'countdown', text: '', countdownSeconds: parseInt(match[1]) });
            }
        } else if (part.startsWith('%%GLITCH:')) {
            const match = part.match(/%%GLITCH:(\d+)%%/);
            if (match) {
                chunks.push({ type: 'glitch', text: '', glitchDuration: parseInt(match[1]) });
            }
        } else if (part.startsWith('%%FILEVIEW:')) {
            const match = part.match(/%%FILEVIEW:([^%]+)%%/);
            if (match) {
                const segments = match[1].split('|');
                const title = segments[0];
                let duration: number | undefined;
                let lines: string[] = [];
                const lastSegment = segments[segments.length - 1];
                if (/^\d+$/.test(lastSegment) && segments.length > 2) {
                    duration = parseInt(lastSegment);
                    lines = segments.slice(1, -1);
                } else {
                    lines = segments.slice(1);
                }
                chunks.push({ type: 'fileview', text: '', fileviewTitle: title, fileviewLines: lines, autoCloseDuration: duration });
            }
        } else if (part.startsWith('%%PROGRESS_MULTI:')) {
            const match = part.match(/%%PROGRESS_MULTI:([^%]+)%%/);
            if (match) {
                const segments = match[1].split('|');
                // last segment is duration
                const duration = parseInt(segments[segments.length - 1]);
                const items: { name: string; target: number }[] = [];
                for (let i = 0; i < segments.length - 1; i += 2) {
                    items.push({ name: segments[i], target: parseInt(segments[i + 1]) });
                }
                chunks.push({ type: 'progress_multi', text: '', multiProgressItems: items, multiProgressDuration: duration });
            }
        } else if (part.startsWith('%%BATTLEMAP:')) {
            const match = part.match(/%%BATTLEMAP:([^:]+):(\d+)%%/);
            if (match) {
                chunks.push({ type: 'battlemap', text: '', battlemapScenario: match[1], battlemapDuration: parseInt(match[2]) });
            }
        } else if (part.startsWith('%%STATUS:')) {
            const match = part.match(/%%STATUS:(?:(info|danger):)?([^%]+)%%/);
            if (match) {
                chunks.push({ type: 'status', text: '', statusLevel: (match[1] as 'info' | 'danger' | undefined) || 'normal', statusMessage: match[2] });
            }
        } else if (part.startsWith('%%OS_COPY:')) {
            const match = part.match(/%%OS_COPY:([^%]+)%%/);
            if (match) {
                const segments = match[1].split('|');
                const duration = parseInt(segments[segments.length - 1]);
                const files = segments.slice(0, segments.length - 1);
                chunks.push({ type: 'os_copy', text: '', osCopyFiles: files, osCopyDuration: duration });
            }
        } else if (part.startsWith('%%PROFILE:')) {
            const match = part.match(/%%PROFILE:([^%]+)%%/);
            if (match) {
                const segments = match[1].split('|');
                const name = segments[0];
                const image = segments[segments.length - 1];
                const details = segments.slice(1, -1);
                chunks.push({ type: 'profile', text: '', profileName: name, profileDetails: details, profileImage: image });
            }
        } else if (part.length > 0) {
            chunks.push({ type: currentType, text: part });
        }
    }
    return chunks;
}

export const Terminal: React.FC<Props> = ({ mode, executionMethod }) => {
    const [renderSpans, setRenderSpans] = useState<RenderSpan[]>([]);
    const [activeLoad, setActiveLoad] = useState<{ progress: number, target: number } | null>(null);
    const [activeSpin, setActiveSpin] = useState<{ frame: number } | null>(null);
    const [activePrompt, setActivePrompt] = useState<{ text: string, answer: string, typed: string } | null>(null);
    const [activeLogin, setActiveLogin] = useState<{ usernameTarget: string, passwordTarget: string, usernameTyped: string, passwordTyped: string, stage: 'username' | 'password' } | null>(null);
    const [isDangerMode, setIsDangerMode] = useState(false);
    const [successState, setSuccessState] = useState<'idle' | 'entering' | 'exiting'>('idle');
    const bottomRef = useRef<HTMLDivElement>(null);

    // New states for new chunk types
    const [activeDecrypt, setActiveDecrypt] = useState<{ target: string, current: string, progress: number } | null>(null);
    const [activeAlert, setActiveAlert] = useState<{ message: string, level: 'info' | 'danger', exiting: boolean } | null>(null);
    const [activeCountdown, setActiveCountdown] = useState<{ remaining: number } | null>(null);
    const [activeGlitch, setActiveGlitch] = useState(false);
    const [activeFileviews, setActiveFileviews] = useState<{ id: number, title: string, lines: string[], revealedLines: number, x: number, y: number, exiting: boolean, autoCloseDuration?: number, startTime?: number }[]>([]);
    const [activeMultiProgress, setActiveMultiProgress] = useState<{ items: { name: string; target: number; progress: number }[] } | null>(null);
    const [activeBattlemap, setActiveBattlemap] = useState<{ scenario: string; startTime: number; duration: number; exiting: boolean } | null>(null);
    const [activeOsCopy, setActiveOsCopy] = useState<{ files: string[]; duration: number; startTime: number; exiting: boolean, waiting?: boolean } | null>(null);
    const [activeProfile, setActiveProfile] = useState<{ name: string; details: string[]; image: string; exiting: boolean } | null>(null);
    const battlemapCanvasRef = useRef<HTMLCanvasElement>(null);

    const spansRef = useRef<RenderSpan[]>([]);
    const currentColorRef = useRef<string | undefined>(undefined);
    const curChunkIdxRef = useRef(0);
    const curCharIdxRef = useRef(0);
    const loadStartTimeRef = useRef(0);
    const fileviewWaitingRef = useRef(false);

    const rawSnippet = mode ? SNIPPETS[mode] : '';
    const chunks = React.useMemo(() => parseSnippet(rawSnippet), [rawSnippet]);

    useEffect(() => {
        // Reset when mode changes
        spansRef.current = [];
        currentColorRef.current = undefined;
        curChunkIdxRef.current = 0;
        curCharIdxRef.current = 0;
        loadStartTimeRef.current = 0;
        fileviewWaitingRef.current = false;
        setRenderSpans([]);
        setActiveLoad(null);
        setActiveSpin(null);
        setActivePrompt(null);
        setActiveLogin(null);
        setIsDangerMode(false);
        setSuccessState('idle');
        setActiveDecrypt(null);
        setActiveAlert(null);
        setActiveCountdown(null);
        setActiveGlitch(false);
        setActiveFileviews([]);
        setActiveMultiProgress(null);
        setActiveOsCopy(null);
        setActiveProfile(null);
        document.body.classList.remove('danger-mode');
        document.body.classList.remove('glitch-mode');
        window.dispatchEvent(new CustomEvent('SCRIPT_PROGRESS', { detail: { progress: 0, active: false } }));
    }, [mode]);

    useEffect(() => {
        if (!isDangerMode) {
            // Force clear file views if exiting danger mode
            setActiveFileviews(prev => {
                if (prev.length > 0) {
                    return prev.map(v => ({ ...v, exiting: true })); // Trigger visual exit
                }
                return prev;
            });
            const timer = setTimeout(() => {
                setActiveFileviews(prev => prev.filter(v => v.autoCloseDuration === undefined && v.startTime === undefined));
                // Only clear the auto-close ones, leave the manual ones intact if they somehow exist outside danger mode
                setActiveFileviews([]);
            }, 400); // Allow animation to finish
            return () => clearTimeout(timer);
        }
    }, [isDangerMode]);

    useEffect(() => {
        if (!mode || chunks.length === 0) return;

        let intervalId: ReturnType<typeof setInterval>;
        let ticks = 0;

        const appendText = (text: string) => {
            const last = spansRef.current[spansRef.current.length - 1];
            if (last && last.color === currentColorRef.current) {
                last.text += text;
            } else {
                spansRef.current.push({ text, color: currentColorRef.current });
            }
            setRenderSpans([...spansRef.current]);
        };

        const advance = (isKeyPress = false) => {
            if (curChunkIdxRef.current >= chunks.length) {
                appendText('\n\n--- RESTARTING SEQUENCE ---\n\n');
                curChunkIdxRef.current = 0;
                curCharIdxRef.current = 0;
                loadStartTimeRef.current = 0;
                fileviewWaitingRef.current = false;
                return;
            }

            const currentChunk = chunks[curChunkIdxRef.current];

            if (currentChunk.type === 'color') {
                currentColorRef.current = currentChunk.colorValue;
                curChunkIdxRef.current++;
                return;
            }

            if (currentChunk.type === 'load' || currentChunk.type === 'spin' || currentChunk.type === 'hex' || currentChunk.type === 'prompt' || currentChunk.type === 'login' || currentChunk.type === 'danger' || currentChunk.type === 'decrypt' || currentChunk.type === 'alert' || currentChunk.type === 'countdown' || currentChunk.type === 'glitch' || currentChunk.type === 'fileview' || currentChunk.type === 'progress_multi' || currentChunk.type === 'battlemap' || currentChunk.type === 'os_copy') return;

            let charsToAdd = 0;
            if (currentChunk.type === 'user') {
                // In auto mode, skip some ticks to simulate human typing cadence
                if (!isKeyPress && Math.random() > 0.55) return;
                charsToAdd = isKeyPress ? Math.floor(Math.random() * 3) + 1 : Math.floor(Math.random() * 2) + 1;
            } else {
                charsToAdd = Math.floor(Math.random() * 30) + 10;
            }

            let nextCharIdx = curCharIdxRef.current + charsToAdd;
            let addedStr = currentChunk.text.substring(curCharIdxRef.current, nextCharIdx);

            if (nextCharIdx >= currentChunk.text.length) {
                addedStr = currentChunk.text.substring(curCharIdxRef.current);
                curCharIdxRef.current = 0;
                curChunkIdxRef.current++;
            } else {
                curCharIdxRef.current = nextCharIdx;
            }

            appendText(addedStr);
        };

        intervalId = setInterval(() => {
            const currentProgress = Math.min(100, Math.floor((curChunkIdxRef.current / chunks.length) * 100));
            window.dispatchEvent(new CustomEvent('SCRIPT_PROGRESS', { detail: { progress: currentProgress, active: true } }));

            if (curChunkIdxRef.current >= chunks.length) {
                advance(false);
                return;
            }

            let currentChunk = chunks[curChunkIdxRef.current];

            // Fast-forward through zero-time chunks like colors and status
            while (
                currentChunk && (
                    currentChunk.type === 'color' ||
                    currentChunk.type === 'status'
                )
            ) {
                if (currentChunk.type === 'color') {
                    currentColorRef.current = currentChunk.colorValue;
                } else if (currentChunk.type === 'status') {
                    window.dispatchEvent(new CustomEvent('STATUS_UPDATE', { detail: { message: currentChunk.statusMessage, level: currentChunk.statusLevel } }));
                }
                curChunkIdxRef.current++;
                currentChunk = chunks[curChunkIdxRef.current];
            }
            if (!currentChunk) return;

            // === DANGER ===
            if (currentChunk.type === 'danger') {
                if (currentChunk.dangerState) {
                    document.body.classList.add('danger-mode');
                    setIsDangerMode(true);
                    setSuccessState('idle');
                } else {
                    document.body.classList.remove('danger-mode');
                    setIsDangerMode(false);
                    setSuccessState('entering');
                    setTimeout(() => setSuccessState('exiting'), 4500);
                    setTimeout(() => setSuccessState('idle'), 4900);
                }
                curChunkIdxRef.current++;
                return;
            }

            // === LOGIN ===
            if (currentChunk.type === 'login') {
                if (!activeLogin) {
                    setActiveLogin({ usernameTarget: currentChunk.loginUser!, passwordTarget: currentChunk.loginPass!, usernameTyped: '', passwordTyped: '', stage: 'username' });
                    if (executionMethod === 'auto') {
                        const user = currentChunk.loginUser!;
                        const pass = currentChunk.loginPass!;
                        let uIdx = 0;
                        let pIdx = 0;
                        // Auto-type username
                        const userInterval = setInterval(() => {
                            uIdx++;
                            setActiveLogin(prev => prev ? { ...prev, usernameTyped: user.substring(0, uIdx) } : null);
                            if (uIdx >= user.length) {
                                clearInterval(userInterval);
                                // Brief pause then auto-type password
                                setTimeout(() => {
                                    setActiveLogin(prev => prev ? { ...prev, stage: 'password' } : null);
                                    const passInterval = setInterval(() => {
                                        pIdx++;
                                        setActiveLogin(prev => prev ? { ...prev, passwordTyped: pass.substring(0, pIdx) } : null);
                                        if (pIdx >= pass.length) {
                                            clearInterval(passInterval);
                                            setTimeout(() => {
                                                appendText(`\n> Login: ${user}\n> Auth: ${'*'.repeat(pass.length)}\n`);
                                                setActiveLogin(null);
                                                curChunkIdxRef.current++;
                                            }, 400);
                                        }
                                    }, 60 + Math.random() * 40);
                                }, 500);
                            }
                        }, 70 + Math.random() * 50);
                    }
                }
                return;
            }

            // === PROMPT ===
            if (currentChunk.type === 'prompt') {
                if (!activePrompt) {
                    setActivePrompt({ text: currentChunk.promptText!, answer: currentChunk.promptAnswer!, typed: '' });
                    if (executionMethod === 'auto') {
                        // Auto-type the prompt answer character by character
                        const answer = currentChunk.promptAnswer!;
                        const promptText = currentChunk.promptText!;
                        let charIdx = 0;
                        const autoTypeInterval = setInterval(() => {
                            charIdx++;
                            const newTyped = answer.substring(0, charIdx);
                            setActivePrompt({ text: promptText, answer, typed: newTyped });
                            if (charIdx >= answer.length) {
                                clearInterval(autoTypeInterval);
                                const isHidden = promptText.toLowerCase().includes('password');
                                const displayFinal = isHidden ? '*'.repeat(answer.length) : answer;
                                setTimeout(() => {
                                    appendText(`\n${promptText} ${displayFinal}\n`);
                                    setActivePrompt(null);
                                    curChunkIdxRef.current++;
                                }, 300);
                            }
                        }, 80 + Math.random() * 60);
                    }
                }
                return;
            }

            // === LOAD BAR ===
            if (currentChunk.type === 'load') {
                if (!loadStartTimeRef.current) {
                    loadStartTimeRef.current = Date.now();
                }
                const elapsed = Date.now() - loadStartTimeRef.current;
                let p = elapsed / currentChunk.loadDuration!;
                if (p >= 1) {
                    p = 1;
                    const finalProgress = currentChunk.loadTarget!;
                    const barLength = 30;
                    const filledCount = Math.floor((finalProgress / 100) * barLength);
                    const emptyCount = barLength - filledCount;
                    const status = finalProgress < 100 ? ' FAILED\n' : ' OK\n';
                    const barContent = `[${'='.repeat(filledCount)}${'.'.repeat(emptyCount)}] ${finalProgress}%${status}`;
                    appendText(barContent);

                    setActiveLoad(null);
                    loadStartTimeRef.current = 0;
                    curChunkIdxRef.current++;
                } else {
                    const currentProgress = Math.floor(p * currentChunk.loadTarget!);
                    setActiveLoad({ progress: currentProgress, target: currentChunk.loadTarget! });
                }
                return;
            }

            // === SPINNER ===
            if (currentChunk.type === 'spin') {
                if (!loadStartTimeRef.current) loadStartTimeRef.current = Date.now();
                const elapsed = Date.now() - loadStartTimeRef.current;

                if (elapsed >= currentChunk.loadDuration!) {
                    appendText(' DONE.\n');
                    setActiveSpin(null);
                    loadStartTimeRef.current = 0;
                    curChunkIdxRef.current++;
                } else {
                    setActiveSpin({ frame: Math.floor(elapsed / 100) % 4 });
                }
                return;
            }

            // === HEX DUMP ===
            if (currentChunk.type === 'hex') {
                if (!loadStartTimeRef.current) loadStartTimeRef.current = Date.now();
                const elapsed = Date.now() - loadStartTimeRef.current;

                if (elapsed >= currentChunk.loadDuration!) {
                    loadStartTimeRef.current = 0;
                    curChunkIdxRef.current++;
                } else {
                    const hex = Array(4).fill(0).map(() => Math.floor(Math.random() * 16).toString(16).toUpperCase()).join('');
                    const addr = '0x' + Array(8).fill(0).map(() => Math.floor(Math.random() * 16).toString(16).toUpperCase()).join('');
                    appendText(`${addr}: ${hex.repeat(4)} ${hex.repeat(4)}\n`);
                    bottomRef.current?.scrollIntoView({ behavior: 'auto' });
                }
                return;
            }

            // === DECRYPT (scramble-to-reveal) ===
            if (currentChunk.type === 'decrypt') {
                if (!loadStartTimeRef.current) loadStartTimeRef.current = Date.now();
                const elapsed = Date.now() - loadStartTimeRef.current;
                const duration = currentChunk.decryptDuration!;
                const target = currentChunk.decryptTarget!;

                if (elapsed >= duration) {
                    appendText(`${target}\n`);
                    setActiveDecrypt(null);
                    loadStartTimeRef.current = 0;
                    curChunkIdxRef.current++;
                } else {
                    const progress = elapsed / duration;
                    const revealedCount = Math.floor(progress * target.length);
                    const glitchChars = '█▓▒░╬╠╣╩╦╚╗╔║─│┼┤├┴┬▀▄▌▐';
                    let current = '';
                    for (let i = 0; i < target.length; i++) {
                        if (i < revealedCount) {
                            current += target[i];
                        } else {
                            current += glitchChars[Math.floor(Math.random() * glitchChars.length)];
                        }
                    }
                    setActiveDecrypt({ target, current, progress });
                }
                return;
            }

            // === ALERT BANNER ===
            if (currentChunk.type === 'alert') {
                if (!loadStartTimeRef.current) loadStartTimeRef.current = Date.now();
                const elapsed = Date.now() - loadStartTimeRef.current;
                const duration = currentChunk.alertDuration!;

                if (elapsed >= duration + 400) {
                    setActiveAlert(null);
                    window.dispatchEvent(new CustomEvent('ALERT_STATUS', { detail: { message: null, level: currentChunk.alertLevel || 'danger' } }));
                    loadStartTimeRef.current = 0;
                    curChunkIdxRef.current++;
                } else if (elapsed >= duration) {
                    if (activeAlert && !activeAlert.exiting) {
                        setActiveAlert({ message: currentChunk.alertMessage!, level: currentChunk.alertLevel || 'danger', exiting: true });
                        window.dispatchEvent(new CustomEvent('ALERT_STATUS', { detail: { message: null, level: currentChunk.alertLevel || 'danger' } }));
                    }
                } else {
                    if (!activeAlert) {
                        setActiveAlert({ message: currentChunk.alertMessage!, level: currentChunk.alertLevel || 'danger', exiting: false });
                        window.dispatchEvent(new CustomEvent('ALERT_STATUS', { detail: { message: currentChunk.alertMessage!, level: currentChunk.alertLevel || 'danger' } }));
                    }
                }
                return;
            }

            // === COUNTDOWN (non-blocking — runs in background while script continues) ===
            if (currentChunk.type === 'countdown') {
                const totalSeconds = currentChunk.countdownSeconds!;
                setActiveCountdown({ remaining: totalSeconds });
                // Start a background countdown that ticks independently
                const countdownStart = Date.now();
                const countdownInterval = setInterval(() => {
                    const elapsed = Date.now() - countdownStart;
                    const remaining = Math.ceil((totalSeconds * 1000 - elapsed) / 1000);
                    if (remaining <= 0) {
                        setActiveCountdown(null);
                        clearInterval(countdownInterval);
                    } else {
                        setActiveCountdown({ remaining });
                    }
                }, 200);
                // Immediately advance — don't block the script
                curChunkIdxRef.current++;
                return;
            }

            // === GLITCH ===
            if (currentChunk.type === 'glitch') {
                if (!loadStartTimeRef.current) loadStartTimeRef.current = Date.now();
                const elapsed = Date.now() - loadStartTimeRef.current;

                if (elapsed >= currentChunk.glitchDuration!) {
                    document.body.classList.remove('glitch-mode');
                    setActiveGlitch(false);
                    loadStartTimeRef.current = 0;
                    curChunkIdxRef.current++;
                } else {
                    if (!activeGlitch) {
                        document.body.classList.add('glitch-mode');
                        setActiveGlitch(true);
                    }
                }
                return;
            }

            // === FILEVIEW MODAL ===
            if (currentChunk.type === 'fileview') {
                if (!activeFileviews.find(v => v.title === currentChunk.fileviewTitle)) {
                    setActiveFileviews(prev => {
                        // Spread them out more across the screen
                        const maxX = 400;
                        const maxY = 300;
                        const x = currentChunk.autoCloseDuration ? 0 : -200 + Math.random() * maxX; // Center auto-closing ones
                        const y = currentChunk.autoCloseDuration ? 0 : -150 + Math.random() * maxY;
                        return [...prev, {
                            id: Date.now(),
                            title: currentChunk.fileviewTitle!,
                            lines: currentChunk.fileviewLines!,
                            revealedLines: 0,
                            x, y,
                            exiting: false,
                            autoCloseDuration: currentChunk.autoCloseDuration,
                            startTime: Date.now()
                        }];
                    });

                    if (!currentChunk.autoCloseDuration) {
                        fileviewWaitingRef.current = true;
                    }
                }

                if (currentChunk.autoCloseDuration) {
                    const currentView = activeFileviews.find(v => v.title === currentChunk.fileviewTitle);
                    if (currentView) {
                        if (currentView.exiting) {
                            curChunkIdxRef.current++;
                            return;
                        }
                        const elapsed = Date.now() - currentView.startTime!;
                        if (elapsed >= currentChunk.autoCloseDuration) {
                            setActiveFileviews(prev => prev.map(v => v.id === currentView.id ? { ...v, exiting: true } : v));
                            setTimeout(() => {
                                setActiveFileviews(prev => prev.filter(v => v.id !== currentView.id));
                            }, 400);
                        }
                    }
                    return; // Block execution and don't require key press
                }

                if (fileviewWaitingRef.current) {
                    if (executionMethod === 'auto') {
                        if (!loadStartTimeRef.current) loadStartTimeRef.current = Date.now();
                        if (Date.now() - loadStartTimeRef.current > 1500) {
                            fileviewWaitingRef.current = false;
                            loadStartTimeRef.current = 0;
                        }
                    }
                    return; // Wait for it to be acked via key or click
                }

                // If it's been acked, we can move to the next chunk
                curChunkIdxRef.current++;
                return;
            }

            // === MULTI PROGRESS ===
            if (currentChunk.type === 'progress_multi') {
                if (!loadStartTimeRef.current) loadStartTimeRef.current = Date.now();
                const elapsed = Date.now() - loadStartTimeRef.current;
                const duration = currentChunk.multiProgressDuration!;
                const items = currentChunk.multiProgressItems!;

                if (elapsed >= duration) {
                    // Print final state to terminal
                    items.forEach(item => {
                        const barLength = 20;
                        const filledCount = Math.floor((item.target / 100) * barLength);
                        const emptyCount = barLength - filledCount;
                        const status = item.target < 100 ? ' STALLED' : ' DONE';
                        appendText(`  ${item.name.padEnd(22)} [${'█'.repeat(filledCount)}${'░'.repeat(emptyCount)}] ${item.target}%${status}\n`);
                    });
                    setActiveMultiProgress(null);
                    loadStartTimeRef.current = 0;
                    curChunkIdxRef.current++;
                } else {
                    const p = elapsed / duration;
                    const progressItems = items.map(item => ({
                        name: item.name,
                        target: item.target,
                        // Each bar progresses at slightly different rates with jitter
                        progress: Math.min(item.target, Math.floor(p * item.target * (0.8 + Math.random() * 0.4)))
                    }));
                    setActiveMultiProgress({ items: progressItems });
                }
                return;
            }

            // === BATTLEMAP ===
            if (currentChunk.type === 'battlemap') {
                if (!activeBattlemap) {
                    setActiveBattlemap({
                        scenario: currentChunk.battlemapScenario!,
                        startTime: Date.now(),
                        duration: currentChunk.battlemapDuration!,
                        exiting: false
                    });
                    if (executionMethod === 'auto') {
                        setTimeout(() => {
                            setActiveBattlemap(prev => prev ? { ...prev, exiting: true } : null);
                            setTimeout(() => {
                                appendText(`\n[BATTLEMAP] ${currentChunk.battlemapScenario!} — analysis complete.\n`);
                                setActiveBattlemap(null);
                                curChunkIdxRef.current++;
                            }, 400);
                        }, currentChunk.battlemapDuration!);
                    }
                }
                return;
            }

            // === OS DIAGLOG / COPY ===
            if (currentChunk.type === 'os_copy') {
                if (!activeOsCopy) {
                    setActiveOsCopy({
                        files: currentChunk.osCopyFiles!,
                        duration: currentChunk.osCopyDuration!,
                        startTime: Date.now(),
                        exiting: false
                    });

                    setTimeout(() => {
                        // Mark as waiting for final click instead of auto-exiting
                        setActiveOsCopy(prev => prev ? { ...prev, waiting: true } : null);
                        fileviewWaitingRef.current = true;
                    }, currentChunk.osCopyDuration!);
                }
                return;
            }

            // === PROFILE POPUP ===
            if (currentChunk.type === 'profile') {
                if (!activeProfile) {
                    setActiveProfile({
                        name: currentChunk.profileName!,
                        details: currentChunk.profileDetails!,
                        image: currentChunk.profileImage!,
                        exiting: false
                    });
                    fileviewWaitingRef.current = true;
                }

                if (fileviewWaitingRef.current) {
                    if (executionMethod === 'auto') {
                        if (!loadStartTimeRef.current) loadStartTimeRef.current = Date.now();
                        if (Date.now() - loadStartTimeRef.current > 3000) {
                            fileviewWaitingRef.current = false;
                            loadStartTimeRef.current = 0;
                            setActiveProfile(prev => prev ? { ...prev, exiting: true } : null);
                            setTimeout(() => setActiveProfile(null), 400);
                        }
                    }
                    return; // Wait for it to be acked via key or click
                }

                // If it's been acked, move to next chunk
                curChunkIdxRef.current++;
                return;
            }

            // === SYSTEM / USER TEXT ===
            if (fileviewWaitingRef.current) return; // Halt script parsing/typing if we are waiting for a modal ack

            if (currentChunk.type === 'system') {
                advance(false);
            } else if (executionMethod === 'auto') {
                ticks++;
                if (ticks % 3 === 0) {
                    advance(false);
                }
            }
        }, 20);

        const handleKeyDown = (e: KeyboardEvent) => {
            if (!e.metaKey && !e.ctrlKey && e.key !== 'Escape' && e.key !== 'F11' && e.key.length === 1) {
                e.preventDefault();
            }

            // Battlemap dismiss
            if (activeBattlemap && !activeBattlemap.exiting) {
                if (e.key.length === 1 || e.key === 'Enter' || e.key === 'Escape') {
                    appendText(`\n[BATTLEMAP] ${activeBattlemap.scenario} — analysis complete.\n`);
                    setActiveBattlemap({ ...activeBattlemap, exiting: true });
                    setTimeout(() => {
                        setActiveBattlemap(null);
                        curChunkIdxRef.current++;
                    }, 400);
                    return;
                }
            }

            // Fileview Wait Ack
            const manualViews = activeFileviews.filter(v => !v.autoCloseDuration && !v.exiting);
            if (manualViews.length > 0 || activeProfile || (activeOsCopy && activeOsCopy.waiting)) {
                if (fileviewWaitingRef.current && (e.key.length === 1 || e.key === 'Enter' || e.key === 'Escape')) {
                    fileviewWaitingRef.current = false;

                    // If we are in OS_COPY final wait, clear EVERYTHING
                    if (activeOsCopy && activeOsCopy.waiting) {
                        setActiveOsCopy(prev => prev ? { ...prev, exiting: true } : null);
                        setActiveFileviews(prev => prev.map(v => ({ ...v, exiting: true })));
                        setTimeout(() => {
                            setActiveOsCopy(null);
                            setActiveFileviews([]);
                            curChunkIdxRef.current++; // Advance OS_COPY chunk
                        }, 400);
                        return;
                    }

                    // If we have an active profile, we still close it as it's a unique identity event
                    if (activeProfile && !activeProfile.exiting) {
                        setActiveProfile(prev => prev ? { ...prev, exiting: true } : null);
                        setTimeout(() => setActiveProfile(null), 400);
                    }
                    // For fileviews, we DON'T close them here anymore to allow stacking.
                    // They will be closed by the OS_COPY completion or a final trigger.
                    return;
                }
            }

            if (activeLogin) {
                if (e.key === 'Enter') {
                    if (activeLogin.stage === 'username') {
                        setActiveLogin({ ...activeLogin, usernameTyped: activeLogin.usernameTarget, stage: 'password' });
                    } else if (activeLogin.stage === 'password') {
                        appendText(`\n[AUTH SYSTEM] WELCOME ${activeLogin.usernameTarget}\n`);
                        setActiveLogin(null);
                        curChunkIdxRef.current++;
                    }
                } else if (e.key.length === 1) {
                    if (activeLogin.stage === 'username') {
                        const expectedChar = activeLogin.usernameTarget[activeLogin.usernameTyped.length];
                        const newTyped = activeLogin.usernameTyped + expectedChar;
                        if (newTyped.length === activeLogin.usernameTarget.length) {
                            setActiveLogin({ ...activeLogin, usernameTyped: newTyped, stage: 'password' });
                        } else {
                            setActiveLogin({ ...activeLogin, usernameTyped: newTyped });
                        }
                    } else if (activeLogin.stage === 'password') {
                        const expectedChar = activeLogin.passwordTarget[activeLogin.passwordTyped.length];
                        const newTyped = activeLogin.passwordTyped + expectedChar;
                        if (newTyped.length === activeLogin.passwordTarget.length) {
                            appendText(`\\n[AUTH SYSTEM] WELCOME ${activeLogin.usernameTarget}\\n`);
                            setActiveLogin(null);
                            curChunkIdxRef.current++;
                        } else {
                            setActiveLogin({ ...activeLogin, passwordTyped: newTyped });
                        }
                    }
                }
                return;
            }

            if (activePrompt) {
                if (e.key === 'Enter') {
                    const isHidden = activePrompt.text.toLowerCase().includes('password');
                    const displayFinal = isHidden ? '*'.repeat(activePrompt.answer.length) : activePrompt.answer;
                    appendText(`\n${activePrompt.text} ${displayFinal}\n`);
                    setActivePrompt(null);
                    curChunkIdxRef.current++;
                } else if (e.key.length === 1) {
                    const expectedChar = activePrompt.answer[activePrompt.typed.length];
                    const newTyped = activePrompt.typed + expectedChar;
                    setActivePrompt({ ...activePrompt, typed: newTyped });

                    if (newTyped.length === activePrompt.answer.length) {
                        const isHidden = activePrompt.text.toLowerCase().includes('password');
                        const displayFinal = isHidden ? '*'.repeat(newTyped.length) : newTyped;
                        appendText(`\n${activePrompt.text} ${displayFinal}\n`);
                        setActivePrompt(null);
                        curChunkIdxRef.current++;
                    }
                }
                return;
            }

            if (executionMethod === 'manual') {
                // DON'T allow manual advance if waiting for a modal acknowledgment
                if (fileviewWaitingRef.current) return;

                if (curChunkIdxRef.current < chunks.length) {
                    const currentChunk = chunks[curChunkIdxRef.current];
                    if (currentChunk && currentChunk.type === 'user') {
                        if (e.key === 'Enter') {
                            // Fast forward the rest of the line
                            const remaining = currentChunk.text.substring(curCharIdxRef.current);
                            if (remaining.length > 0) {
                                appendText(remaining);
                                curCharIdxRef.current = 0;
                                curChunkIdxRef.current++;
                            }
                        } else {
                            advance(true);
                        }
                    }
                }
            }
        };

        const handleClick = () => {
            if (activeProfile && !activeProfile.exiting) {
                if (fileviewWaitingRef.current) {
                    fileviewWaitingRef.current = false;
                    setActiveProfile(prev => prev ? { ...prev, exiting: true } : null);
                    setTimeout(() => setActiveProfile(null), 400);
                    return;
                }
            }

            const manualViews = activeFileviews.filter(v => !v.autoCloseDuration && !v.exiting);
            if (manualViews.length > 0 || activeProfile || (activeOsCopy && activeOsCopy.waiting)) {
                if (fileviewWaitingRef.current) {
                    fileviewWaitingRef.current = false;

                    // If we are in OS_COPY final wait, clear EVERYTHING
                    if (activeOsCopy && activeOsCopy.waiting) {
                        setActiveOsCopy(prev => prev ? { ...prev, exiting: true } : null);
                        setActiveFileviews(prev => prev.map(v => ({ ...v, exiting: true })));
                        setTimeout(() => {
                            setActiveOsCopy(null);
                            setActiveFileviews([]);
                            curChunkIdxRef.current++; // Advance OS_COPY chunk
                        }, 400);
                        return;
                    }

                    // If we have an active profile, we still close it as it's a unique identity event
                    if (activeProfile && !activeProfile.exiting) {
                        setActiveProfile(prev => prev ? { ...prev, exiting: true } : null);
                        setTimeout(() => setActiveProfile(null), 400);
                    }
                    // Don't clear activeFileviews here to allow stacking
                    return;
                }
            }
            if (activeBattlemap && !activeBattlemap.exiting) {
                appendText(`\n[BATTLEMAP] ${activeBattlemap.scenario} — analysis complete.\n`);
                setActiveBattlemap({ ...activeBattlemap, exiting: true });
                setTimeout(() => {
                    setActiveBattlemap(null);
                    curChunkIdxRef.current++;
                }, 400);
                return;
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('click', handleClick);

        return () => {
            clearInterval(intervalId);
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('click', handleClick);
        };
    }, [mode, executionMethod, chunks, activePrompt, activeLogin, activeFileviews, activeBattlemap, activeOsCopy, activeMultiProgress, activeProfile]);

    // Fileview line reveal timer
    useEffect(() => {
        if (activeFileviews.length === 0) return;

        const incompleteViews = activeFileviews.filter(v => v.revealedLines < v.lines.length);
        if (incompleteViews.length === 0) return;

        const hasAutoClose = activeFileviews.some(v => v.autoCloseDuration);

        const timer = setTimeout(() => {
            setActiveFileviews(prev => prev.map(v => {
                const chunkRate = v.autoCloseDuration ? 15 : 5;
                return v.revealedLines < v.lines.length ? { ...v, revealedLines: v.revealedLines + chunkRate } : v;
            }));
        }, hasAutoClose ? 30 : 100);

        return () => clearTimeout(timer);
    }, [activeFileviews]);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'auto' });
    }, [renderSpans, activeLoad, activeSpin, activePrompt, activeLogin, activeDecrypt]);

    // Battlemap canvas animation
    useEffect(() => {
        if (!activeBattlemap || activeBattlemap.exiting) return;
        const canvas = battlemapCanvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const W = canvas.width;
        const H = canvas.height;
        const isDanger = document.body.classList.contains('danger-mode');
        const nodeColor = isDanger ? '#ff3333' : '#0f0';
        const dimColor = isDanger ? '#661111' : '#050';
        const agentColor = '#ff3333';

        // Define nodes
        const myNode = { x: W / 2, y: H / 2, label: 'YOU', r: 8 };
        const relayNodes = [
            { x: W * 0.2, y: H * 0.3, label: 'PROXY-1 (Bucharest)', r: 5 },
            { x: W * 0.35, y: H * 0.7, label: 'RELAY-2 (Seoul)', r: 5 },
            { x: W * 0.65, y: H * 0.25, label: 'RELAY-3 (Reykjavik)', r: 5 },
            { x: W * 0.75, y: H * 0.65, label: 'TOR-4 (Amsterdam)', r: 5 },
            { x: W * 0.15, y: H * 0.6, label: 'EXIT-5 (São Paulo)', r: 5 },
        ];
        const agentStartNodes = [
            { sx: W * 0.05, sy: H * 0.1, label: 'NSA-TAO', r: 7 },
            { sx: W * 0.9, sy: H * 0.15, label: 'GCHQ-JTRIG', r: 7 },
            { sx: W * 0.85, sy: H * 0.85, label: 'CIA-IOC', r: 7 },
        ];

        // Connection pairs (relay mesh + connections to you)
        const connections = [
            [myNode, relayNodes[0]], [myNode, relayNodes[2]], [myNode, relayNodes[3]],
            [relayNodes[0], relayNodes[1]], [relayNodes[1], relayNodes[4]],
            [relayNodes[2], relayNodes[3]], [relayNodes[3], relayNodes[4]],
        ];

        // Particles for connection pulses
        const particles: { fromX: number; fromY: number; toX: number; toY: number; t: number; speed: number }[] = [];
        connections.forEach(([from, to]) => {
            particles.push({ fromX: from.x, fromY: from.y, toX: to.x, toY: to.y, t: Math.random(), speed: 0.005 + Math.random() * 0.01 });
        });

        let animFrame: number;
        const startTime = activeBattlemap.startTime;

        const draw = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(1, elapsed / activeBattlemap.duration);

            ctx.clearRect(0, 0, W, H);

            // Grid background
            ctx.strokeStyle = dimColor;
            ctx.lineWidth = 0.5;
            ctx.globalAlpha = 0.3;
            for (let x = 0; x < W; x += 30) {
                ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
            }
            for (let y = 0; y < H; y += 30) {
                ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
            }
            ctx.globalAlpha = 1;

            // Draw connections
            ctx.strokeStyle = nodeColor;
            ctx.lineWidth = 1;
            ctx.globalAlpha = 0.4;
            connections.forEach(([from, to]) => {
                ctx.beginPath();
                ctx.moveTo(from.x, from.y);
                ctx.lineTo(to.x, to.y);
                ctx.stroke();
            });
            ctx.globalAlpha = 1;

            // Draw connection pulses
            particles.forEach(p => {
                p.t += p.speed;
                if (p.t > 1) p.t = 0;
                const px = p.fromX + (p.toX - p.fromX) * p.t;
                const py = p.fromY + (p.toY - p.fromY) * p.t;
                ctx.beginPath();
                ctx.arc(px, py, 2, 0, Math.PI * 2);
                ctx.fillStyle = nodeColor;
                ctx.globalAlpha = 0.8;
                ctx.fill();
            });
            ctx.globalAlpha = 1;

            // Draw relay nodes
            relayNodes.forEach(node => {
                ctx.beginPath();
                ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2);
                ctx.fillStyle = dimColor;
                ctx.fill();
                ctx.strokeStyle = nodeColor;
                ctx.lineWidth = 1;
                ctx.stroke();
                ctx.fillStyle = nodeColor;
                ctx.font = '9px Courier New';
                ctx.globalAlpha = 0.6;
                ctx.fillText(node.label, node.x + 10, node.y + 3);
                ctx.globalAlpha = 1;
            });

            // Draw your node (pulsing)
            const pulse = Math.sin(elapsed / 200) * 3 + 3;
            ctx.beginPath();
            ctx.arc(myNode.x, myNode.y, myNode.r + pulse, 0, Math.PI * 2);
            ctx.fillStyle = `${nodeColor}33`;
            ctx.fill();
            ctx.beginPath();
            ctx.arc(myNode.x, myNode.y, myNode.r, 0, Math.PI * 2);
            ctx.fillStyle = nodeColor;
            ctx.fill();
            ctx.font = 'bold 11px Courier New';
            ctx.fillStyle = nodeColor;
            ctx.fillText(myNode.label, myNode.x + 14, myNode.y + 4);

            // Draw agent nodes approaching
            agentStartNodes.forEach((agent, i) => {
                const approach = Math.min(progress * 1.5, 0.7 + Math.sin(elapsed / 500 + i) * 0.05);
                const ax = agent.sx + (myNode.x - agent.sx) * approach;
                const ay = agent.sy + (myNode.y - agent.sy) * approach;

                // Agent trace line (dashed)
                ctx.setLineDash([4, 4]);
                ctx.strokeStyle = agentColor;
                ctx.lineWidth = 1;
                ctx.globalAlpha = 0.5;
                ctx.beginPath();
                ctx.moveTo(agent.sx, agent.sy);
                ctx.lineTo(ax, ay);
                ctx.stroke();
                ctx.setLineDash([]);
                ctx.globalAlpha = 1;

                // Agent node
                const agentPulse = Math.sin(elapsed / 150 + i) * 2 + 2;
                ctx.beginPath();
                ctx.arc(ax, ay, agent.r + agentPulse, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(255, 0, 51, 0.15)';
                ctx.fill();
                ctx.beginPath();
                ctx.arc(ax, ay, agent.r, 0, Math.PI * 2);
                ctx.fillStyle = agentColor;
                ctx.fill();
                ctx.font = 'bold 10px Courier New';
                ctx.fillStyle = agentColor;
                ctx.fillText(agent.label, ax + 12, ay + 4);

                // Status text
                const status = progress < 0.3 ? 'TRACKING' : progress < 0.6 ? 'CLOSING IN' : progress < 0.85 ? 'INTERCEPTING' : 'CRITICAL';
                ctx.font = '8px Courier New';
                ctx.globalAlpha = 0.7;
                ctx.fillText(`[${status}]`, ax + 12, ay + 15);
                ctx.globalAlpha = 1;
            });

            // Scanline
            const scanY = (elapsed / 20) % H;
            ctx.fillStyle = `${nodeColor}08`;
            ctx.fillRect(0, scanY, W, 2);

            // Header text
            ctx.font = 'bold 12px Courier New';
            ctx.fillStyle = nodeColor;
            ctx.fillText(`NETWORK THREAT MAP // ${activeBattlemap.scenario}`, 10, 18);
            ctx.font = '9px Courier New';
            ctx.globalAlpha = 0.6;
            ctx.fillText(`HOSTILE AGENTS: 3  |  RELAY NODES: 5  |  THREAT: ${progress < 0.5 ? 'MODERATE' : 'CRITICAL'}`, 10, 32);
            ctx.globalAlpha = 1;

            animFrame = requestAnimationFrame(draw);
        };

        animFrame = requestAnimationFrame(draw);
        return () => cancelAnimationFrame(animFrame);
    }, [activeBattlemap]);

    const renderActiveLoadBar = () => {
        if (!activeLoad) return null;
        const barLength = 30;
        const filledCount = Math.floor((activeLoad.progress / 100) * barLength);
        const emptyCount = barLength - filledCount;
        return `\n[${'='.repeat(filledCount)}${'.'.repeat(emptyCount)}] ${activeLoad.progress}%`;
    };

    const renderActiveSpinner = () => {
        if (!activeSpin) return null;
        const frames = ['-', '\\', '|', '/'];
        return ` ${frames[activeSpin.frame]}`;
    };

    const renderActivePrompt = () => {
        if (!activePrompt) return null;
        const isHidden = activePrompt.text.toLowerCase().includes('password');
        const displayTyped = isHidden ? '*'.repeat(activePrompt.typed.length) : activePrompt.typed;
        return `\n${activePrompt.text} ${displayTyped}`;
    };

    const renderActiveDecrypt = () => {
        if (!activeDecrypt) return null;
        return `\n> DECRYPTING: ${activeDecrypt.current}`;
    };

    const renderActiveMultiProgress = () => {
        if (!activeMultiProgress) return null;
        return (
            <div style={{ fontFamily: 'inherit', marginTop: '4px' }}>
                {activeMultiProgress.items.map((item, i) => {
                    const barLength = 20;
                    const filledCount = Math.floor((item.progress / 100) * barLength);
                    const emptyCount = barLength - filledCount;
                    const speed = (5 + Math.random() * 20).toFixed(1);
                    return (
                        <div key={i} style={{ whiteSpace: 'pre' }}>
                            {`  ${item.name.padEnd(22)} [${'█'.repeat(filledCount)}${'░'.repeat(emptyCount)}] ${item.progress.toString().padStart(3)}%  ${speed} MB/s`}
                        </div>
                    );
                })}
            </div>
        );
    };

    const renderLoginPopup = () => {
        if (!activeLogin) return null;
        return (
            <div className="login-modal" style={{ zIndex: 100 }}>
                <div style={{ width: '220px', borderRight: '2px solid var(--primary-color)', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ position: 'absolute', top: '-15px', left: '-2px', backgroundColor: 'var(--primary-color)', color: '#000', padding: '2px 15px', fontSize: '1.2rem', fontWeight: 'bold' }}>LOG IN</div>
                    <div className="scene">
                        <div className="cube">
                            <div className="cube__face cube__face--front"></div>
                            <div className="cube__face cube__face--back"></div>
                            <div className="cube__face cube__face--right"></div>
                            <div className="cube__face cube__face--left"></div>
                            <div className="cube__face cube__face--top"></div>
                            <div className="cube__face cube__face--bottom"></div>
                        </div>
                    </div>
                    <div style={{ position: 'absolute', top: '10px', right: '10px', width: '10px', height: '10px', borderTop: '2px solid var(--primary-color)', borderRight: '2px solid var(--primary-color)' }} />
                    <div style={{ position: 'absolute', bottom: '10px', left: '10px', width: '10px', height: '10px', borderBottom: '2px solid var(--primary-color)', borderLeft: '2px solid var(--primary-color)' }} />
                </div>
                <div style={{ flex: 1, padding: '30px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '25px' }}>
                    <div style={{ fontSize: '1.4rem', fontWeight: 'bold', borderBottom: '1px solid var(--primary-color)', paddingBottom: '5px' }}>
                        AUTH SERVER PORTAL
                    </div>
                    <div style={{ border: '1px solid var(--primary-color)', padding: '10px', position: 'relative', height: '2rem', display: 'flex', alignItems: 'center', fontSize: '1.2rem' }}>
                        <div style={{ position: 'absolute', top: '-10px', right: '10px', backgroundColor: 'rgba(0, 5, 0, 1)', color: 'var(--primary-color)', fontSize: '0.8rem', padding: '0 5px' }}>USERNAME</div>
                        {activeLogin.stage === 'username' ? activeLogin.usernameTyped + '_' : activeLogin.usernameTyped}
                    </div>
                    <div style={{ border: '1px solid var(--primary-color)', padding: '10px', position: 'relative', height: '2rem', display: 'flex', alignItems: 'center', fontSize: '1.2rem' }}>
                        <div style={{ position: 'absolute', top: '-10px', right: '10px', backgroundColor: 'rgba(0, 5, 0, 1)', color: 'var(--primary-color)', fontSize: '0.8rem', padding: '0 5px' }}>PASSWORD</div>
                        {activeLogin.stage === 'password' ? '*'.repeat(activeLogin.passwordTyped.length) + '_' : '*'.repeat(activeLogin.passwordTyped.length)}
                    </div>
                </div>
            </div>
        );
    };

    const renderDangerPopup = () => {
        return null;
    };

    const renderSuccessPopup = () => {
        if (successState === 'idle') return null;
        return (
            <div className={`success-modal ${successState === 'entering' ? 'tv-on' : 'tv-off'}`} style={{ zIndex: 105 }}>
                <div style={{ width: '240px', borderRight: '2px solid #0f0', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div className="scene">
                        <div className="cube" style={{ animationDuration: '6s', animationDirection: 'reverse' }}>
                            <div className="cube__face cube__face--front"></div>
                            <div className="cube__face cube__face--back"></div>
                            <div className="cube__face cube__face--right"></div>
                            <div className="cube__face cube__face--left"></div>
                            <div className="cube__face cube__face--top"></div>
                            <div className="cube__face cube__face--bottom"></div>
                        </div>
                    </div>
                    <div style={{ position: 'absolute', top: '10px', right: '10px', width: '10px', height: '10px', borderTop: '2px solid #0f0', borderRight: '2px solid #0f0' }} />
                    <div style={{ position: 'absolute', bottom: '10px', left: '10px', width: '10px', height: '10px', borderBottom: '2px solid #0f0', borderLeft: '2px solid #0f0' }} />
                </div>
                <div style={{ flex: 1, padding: '20px 30px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '15px' }}>
                    <div style={{ fontSize: '1.8rem', fontWeight: 'bold', borderBottom: '2px solid #0f0', paddingBottom: '5px', color: '#0f0' }}>
                        THREAT MITIGATED
                    </div>
                    <div style={{ fontSize: '1.2rem', lineHeight: '1.6', color: '#0a0' }}>
                        &gt; [✓] TRACE SEVERED AND IP MASQUERADED.<br />
                        &gt; [✓] FIREWALL COUNTER-MEASURES BYPASSED.<br />
                        &gt; [✓] <strong>INTERCEPTION FAILED.</strong><br />
                        &gt; MAIN SYSTEM UPLINK SECURED.
                    </div>
                </div>
            </div>
        );
    };

    // === NEW MODALS ===

    const renderAlertBanner = () => {
        return null;
    };

    const renderCountdownOverlay = () => {
        if (!activeCountdown) return null;
        return (
            <div className="countdown-overlay">
                <div className="countdown-label">TIME UNTIL TRACE</div>
                <div className="countdown-number">{activeCountdown.remaining}</div>
                <div className="countdown-sublabel">SECONDS</div>
            </div>
        );
    };

    const renderFileviewModal = () => {
        if (activeFileviews.length === 0) return null;

        return (
            <>
                {activeFileviews.map((fv, index) => {
                    const allRevealed = fv.revealedLines >= fv.lines.length;
                    return (
                        <div key={fv.id} className={`fileview-modal ${fv.exiting ? 'fileview-exit' : ''}`} style={{ zIndex: 100 + index, '--tx': `${fv.x}px`, '--ty': `${fv.y}px` } as React.CSSProperties}>
                            <div style={{ borderBottom: '2px solid var(--primary-color)', padding: '12px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '1.1rem', fontWeight: 'bold', letterSpacing: '2px' }}>FILE_VIEWER // ::{fv.title}::</span>
                                <span style={{ fontSize: '0.8rem', opacity: 0.7 }}>[CLASSIFIED]</span>
                            </div>
                            <div style={{ flex: 1, padding: '15px 20px', display: 'flex', flexDirection: 'column', gap: '6px', overflowY: 'auto' }}>
                                {fv.lines.slice(0, fv.revealedLines).map((line, i) => (
                                    <div key={i} style={{ fontSize: '1.05rem', whiteSpace: 'pre', animation: 'fadeInLine 0.1s ease-out' }}>
                                        {line}
                                    </div>
                                ))}
                                {!allRevealed && <span className="blinking-cursor" style={{ width: '8px', display: 'inline-block' }}>_</span>}
                            </div>
                            {allRevealed && (
                                <div style={{ borderTop: '1px solid var(--primary-color)', padding: '8px 20px', fontSize: '0.85rem', opacity: 0.7, textAlign: 'center', animation: 'blink 1s infinite' }}>
                                    ACTIVE DOCUMENT — PROCESSING
                                </div>
                            )}
                        </div>
                    );
                })}
            </>
        );
    };

    const renderBattlemapPopup = () => {
        if (!activeBattlemap) return null;
        return (
            <div className={`fileview-modal ${activeBattlemap.exiting ? 'fileview-exit' : ''}`} style={{ zIndex: 100, width: '750px', maxHeight: '450px' }}>
                <div style={{ borderBottom: '2px solid var(--primary-color)', padding: '8px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '1rem', fontWeight: 'bold', letterSpacing: '2px' }}>NETWORK THREAT MAP // ::{activeBattlemap.scenario}::</span>
                    <span style={{ fontSize: '0.8rem', opacity: 0.7 }}>[LIVE]</span>
                </div>
                <div style={{ flex: 1, padding: '0' }}>
                    <canvas ref={battlemapCanvasRef} width={750} height={380} style={{ width: '100%', height: '100%', display: 'block' }} />
                </div>
                <div style={{ borderTop: '1px solid var(--primary-color)', padding: '6px 20px', fontSize: '0.8rem', opacity: 0.7, textAlign: 'center', animation: 'blink 1s infinite' }}>
                    PRESS ANY KEY TO DISMISS
                </div>
            </div>
        );
    };

    const renderOsCopyModal = () => {
        if (!activeOsCopy) return null;

        const elapsed = Date.now() - activeOsCopy.startTime;
        const progress = Math.min(1, elapsed / activeOsCopy.duration);
        const fileIndex = Math.floor(progress * (activeOsCopy.files.length - 1));
        const currentFile = activeOsCopy.files[fileIndex] || activeOsCopy.files[activeOsCopy.files.length - 1];

        return (
            <div className={`os-copy-modal ${activeOsCopy.exiting ? 'os-copy-exit' : ''}`} style={{ zIndex: 1500 }}>
                <div className="os-copy-header">
                    <span>[ FILE_TRANSFER_PROTOCOL ]</span>
                    <div className="os-copy-status-light" />
                </div>
                <div className="os-copy-body">
                    <div style={{ marginBottom: '15px' }}>
                        <div style={{ fontSize: '0.9rem', marginBottom: '8px', color: 'var(--primary-color)', opacity: 0.8 }}>
                            QUEUE: {activeOsCopy.files.length} ITEMS // DEST: /dev/null/drop
                        </div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--primary-color)', wordBreak: 'break-all', opacity: 0.6 }}>
                            {progress < 1 ? `TRANSFERRING: ${currentFile}` : 'SEQUENCE_COMPLETE.'}
                        </div>
                    </div>

                    <div className="os-copy-progress-container">
                        <div className="os-copy-progress-bar" style={{ width: `${progress * 100}%` }} />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '5px', fontSize: '0.8rem', opacity: 0.5 }}>
                        <span>CHUNK_OFFSET: {Math.floor(progress * Math.random() * 8000)}</span>
                        <span>{Math.floor(progress * 100)}%</span>
                    </div>

                    {activeOsCopy.waiting && (
                        <div style={{
                            marginTop: '20px',
                            padding: '12px',
                            border: '1px solid var(--primary-color)',
                            color: 'var(--primary-color)',
                            fontSize: '0.85rem',
                            textAlign: 'center',
                            animation: 'blink 1s infinite',
                            backgroundColor: 'rgba(0, 255, 0, 0.05)',
                            fontWeight: 'bold',
                            letterSpacing: '1px'
                        }}>
                            {'>'} UPLINK_STANDBY: PRESS ANY KEY TO DISMISS
                        </div>
                    )}
                </div>
            </div>
        );
    };

    const renderProfileModal = () => {
        if (!activeProfile) return null;
        return (
            <div className={`profile-modal ${activeProfile.exiting ? 'profile-exit' : ''}`} style={{ zIndex: 200 } as React.CSSProperties}>
                <div style={{ borderBottom: '2px solid var(--primary-color)', padding: '12px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>ACCESS GRANTED // IDENTITY CONFIRMED</span>
                    <span style={{ fontSize: '0.8rem', opacity: 0.7 }}>[SYSTEM ALERT]</span>
                </div>
                <div style={{ padding: '20px', display: 'flex', gap: '20px' }}>
                    <div className="glitch-image" style={{ width: '150px', height: '200px', border: '1px solid var(--primary-color)', overflow: 'hidden', flexShrink: 0 }}>
                        <img src={`/${activeProfile.image}`} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover', filter: `grayscale(100%) sepia(100%) hue-rotate(${isDangerMode ? '300deg' : '60deg'}) saturate(3) brightness(1.2)` }} />
                    </div>
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <div style={{ fontSize: '2rem', fontWeight: 'bold', textTransform: 'uppercase', color: '#fff', textShadow: '0 0 10px var(--primary-color)' }}>{activeProfile.name}</div>
                        {activeProfile.details.map((detail, idx) => (
                            <div key={idx} style={{ fontSize: '1.2rem', color: '#ffea00' }}>&gt; {detail}</div>
                        ))}
                        <div style={{ marginTop: 'auto', fontSize: '1.1rem', color: 'var(--primary-color)', borderTop: '1px dashed var(--primary-color)', paddingTop: '10px' }}>
                            STATUS: LOGGED IN SUCCESSFULLY
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all', paddingBottom: '70px', fontSize: '1.2rem', lineHeight: '1.5' }}>
            {renderSpans.map((span, idx) => (
                <span key={idx} style={{ color: span.color }}>{span.text}</span>
            ))}
            <span style={{ color: currentColorRef.current }}>
                {activeLoad && renderActiveLoadBar()}
                {activeSpin && renderActiveSpinner()}
                {activePrompt && renderActivePrompt()}
                {activeDecrypt && renderActiveDecrypt()}
                {activeMultiProgress && renderActiveMultiProgress()}
                {!activeLoad && !activeSpin && !activeLogin && activeFileviews.length === 0 && !activeBattlemap && <span className="blinking-cursor">_</span>}
            </span>
            {ReactDOM.createPortal(
                <>
                    {renderLoginPopup()}
                    {renderDangerPopup()}
                    {renderSuccessPopup()}
                    {renderAlertBanner()}
                    {renderCountdownOverlay()}
                    {renderFileviewModal()}
                    {renderProfileModal()}
                    {renderBattlemapPopup()}
                    {renderOsCopyModal()}
                </>,
                document.body
            )}
            <div ref={bottomRef} />
        </div>
    );
};

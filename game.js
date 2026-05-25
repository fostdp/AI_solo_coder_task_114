class LightPuzzleGame {
    constructor() {
        this.currentLevel = 1;
        this.totalLevels = 10;
        this.timer = 0;
        this.timerInterval = null;
        this.opticalElements = [];
        this.lightRays = [];
        this.isDragging = false;
        this.isRotating = false;
        this.selectedElement = null;
        this.dragOffset = { x: 0, y: 0 };
        this.levelCompleted = this.loadLevelProgress();
        this.bestTimes = this.loadBestTimes();
        this.levelStars = this.loadLevelStars();
        this.customLevels = this.loadCustomLevels();
        
        this.isEditorMode = false;
        this.editorTool = null;
        this.editorLaser = null;
        this.editorTargets = [];
        this.editorPlacedElements = [];
        this.editorAvailableElements = {
            mirror: 0,
            prism: 0,
            splitter: 0
        };
        this.currentLevelType = 'official';
        this.currentCustomLevelIndex = -1;
        
        this.initGame();
    }
    
    initGame() {
        this.svg = document.getElementById('game-svg');
        this.lightRaysGroup = document.getElementById('light-rays');
        this.opticalElementsGroup = document.getElementById('optical-elements');
        this.laserSourceGroup = document.getElementById('laser-source');
        this.targetsGroup = document.getElementById('targets');
        
        this.setupEventListeners();
        this.loadLevel(1, 'official');
        this.renderLevelButtons();
    }
    
    setupEventListeners() {
        const toolItems = document.querySelectorAll('.tool-item');
        toolItems.forEach(item => {
            item.addEventListener('mousedown', (e) => this.startToolDrag(e, item));
        });
        
        this.svg.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.svg.addEventListener('mouseup', (e) => this.handleMouseUp(e));
        this.svg.addEventListener('mouseleave', (e) => this.handleMouseUp(e));
        
        document.getElementById('reset-btn').addEventListener('click', () => this.resetLevel());
        document.getElementById('menu-btn').addEventListener('click', () => this.showLevelMenu());
        document.getElementById('close-menu-btn').addEventListener('click', () => this.hideLevelMenu());
        document.getElementById('next-level-btn').addEventListener('click', () => this.nextLevel());
        document.getElementById('replay-btn').addEventListener('click', () => this.replayLevel());
        
        document.getElementById('editor-mode-btn').addEventListener('click', () => this.toggleEditorMode());
        
        const editorTools = document.querySelectorAll('.editor-tool');
        editorTools.forEach(tool => {
            tool.addEventListener('mousedown', (e) => this.selectEditorTool(e, tool));
        });
        
        const countBtns = document.querySelectorAll('.count-btn');
        countBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.handleCountChange(e));
        });
        
        document.getElementById('test-level-btn').addEventListener('click', () => this.testEditorLevel());
        document.getElementById('save-level-btn').addEventListener('click', () => this.saveEditorLevel());
        document.getElementById('clear-editor-btn').addEventListener('click', () => this.clearEditor());
        
        const tabBtns = document.querySelectorAll('.tab-btn');
        tabBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e));
        });
        
        document.getElementById('play-saved-btn').addEventListener('click', () => this.playSavedLevel());
        document.getElementById('continue-edit-btn').addEventListener('click', () => this.continueEditing());
        
        document.addEventListener('dragstart', (e) => e.preventDefault());
    }
    
    getOfficialLevels() {
        return [
            {
                id: 1,
                name: "初识反射",
                description: "使用平面镜将光线反射到目标",
                laser: { x: 50, y: 300, angle: 0 },
                targets: [{ x: 750, y: 300 }],
                availableElements: [
                    { type: 'mirror', count: 1 }
                ],
                parTimes: { three: 30, two: 60, one: 120 },
                parElements: 1
            },
            {
                id: 2,
                name: "双重反射",
                description: "使用两面镜子完成光线反射",
                laser: { x: 50, y: 100, angle: 0 },
                targets: [{ x: 750, y: 500 }],
                availableElements: [
                    { type: 'mirror', count: 2 }
                ],
                parTimes: { three: 45, two: 90, one: 180 },
                parElements: 2
            },
            {
                id: 3,
                name: "光线迷宫",
                description: "巧妙放置镜子引导光线",
                laser: { x: 50, y: 300, angle: 0 },
                targets: [{ x: 50, y: 500 }],
                availableElements: [
                    { type: 'mirror', count: 3 }
                ],
                parTimes: { three: 60, two: 120, one: 240 },
                parElements: 3
            },
            {
                id: 4,
                name: "折射入门",
                description: "使用三棱镜改变光线方向",
                laser: { x: 50, y: 300, angle: 0 },
                targets: [{ x: 750, y: 150 }],
                availableElements: [
                    { type: 'mirror', count: 1 },
                    { type: 'prism', count: 1 }
                ],
                parTimes: { three: 60, two: 120, one: 240 },
                parElements: 2
            },
            {
                id: 5,
                name: "棱镜艺术",
                description: "使用多个三棱镜完成挑战",
                laser: { x: 50, y: 300, angle: 0 },
                targets: [{ x: 750, y: 500 }],
                availableElements: [
                    { type: 'prism', count: 2 }
                ],
                parTimes: { three: 75, two: 150, one: 300 },
                parElements: 2
            },
            {
                id: 6,
                name: "光线分裂",
                description: "使用分束器同时照亮两个目标",
                laser: { x: 50, y: 300, angle: 0 },
                targets: [
                    { x: 750, y: 150 },
                    { x: 750, y: 450 }
                ],
                availableElements: [
                    { type: 'splitter', count: 1 }
                ],
                parTimes: { three: 45, two: 90, one: 180 },
                parElements: 1
            },
            {
                id: 7,
                name: "光学大师",
                description: "综合使用所有元件",
                laser: { x: 50, y: 200, angle: 0 },
                targets: [
                    { x: 750, y: 100 },
                    { x: 750, y: 500 }
                ],
                availableElements: [
                    { type: 'mirror', count: 2 },
                    { type: 'splitter', count: 1 }
                ],
                parTimes: { three: 90, two: 180, one: 360 },
                parElements: 3
            },
            {
                id: 8,
                name: "光线舞者",
                description: "构建复杂的光线路径",
                laser: { x: 50, y: 550, angle: 90 },
                targets: [{ x: 50, y: 50 }],
                availableElements: [
                    { type: 'mirror', count: 4 },
                    { type: 'prism', count: 1 }
                ],
                parTimes: { three: 120, two: 240, one: 480 },
                parElements: 5
            },
            {
                id: 9,
                name: "三重奏",
                description: "使用多个分束器照亮三个目标",
                laser: { x: 400, y: 50, angle: 90 },
                targets: [
                    { x: 100, y: 550 },
                    { x: 400, y: 550 },
                    { x: 700, y: 550 }
                ],
                availableElements: [
                    { type: 'splitter', count: 2 },
                    { type: 'mirror', count: 2 }
                ],
                parTimes: { three: 120, two: 240, one: 480 },
                parElements: 4
            },
            {
                id: 10,
                name: "终极挑战",
                description: "完成所有元件的终极挑战",
                laser: { x: 50, y: 300, angle: 0 },
                targets: [
                    { x: 100, y: 50 },
                    { x: 700, y: 50 },
                    { x: 400, y: 550 }
                ],
                availableElements: [
                    { type: 'mirror', count: 3 },
                    { type: 'prism', count: 2 },
                    { type: 'splitter', count: 2 }
                ],
                parTimes: { three: 180, two: 360, one: 720 },
                parElements: 7
            }
        ];
    }
    
    loadLevel(levelId, levelType = 'official', customIndex = -1) {
        this.currentLevel = levelId;
        this.currentLevelType = levelType;
        this.currentCustomLevelIndex = customIndex;
        this.opticalElements = [];
        this.lightRays = [];
        
        this.resetTimer();
        this.startTimer();
        
        if (levelType === 'official') {
            document.getElementById('level-display').textContent = `关卡: ${levelId}/${this.totalLevels}`;
            document.getElementById('game-title').textContent = '光线折射解谜';
        } else {
            document.getElementById('level-display').textContent = `自定义关卡`;
            document.getElementById('game-title').textContent = '光线折射解谜 - 玩家关卡';
        }
        
        this.updateStarDisplay();
        
        this.clearCanvas();
        
        let level;
        if (levelType === 'official') {
            const levels = this.getOfficialLevels();
            level = levels.find(l => l.id === levelId);
        } else {
            level = this.customLevels[customIndex];
        }
        
        if (!level) return;
        
        this.currentLevelData = level;
        
        this.drawLaserSource(level.laser);
        
        level.targets.forEach(target => {
            this.drawTarget(target);
        });
        
        this.updateToolCounts(level.availableElements);
        
        this.drawGrid();
        
        this.updateLightRays();
        
        this.hideLevelMenu();
        this.hideVictoryModal();
    }
    
    updateToolCounts(availableElements) {
        const counts = { mirror: 0, prism: 0, splitter: 0 };
        
        availableElements.forEach(elem => {
            counts[elem.type] = elem.count;
        });
        
        document.getElementById('count-mirror').textContent = counts.mirror;
        document.getElementById('count-prism').textContent = counts.prism;
        document.getElementById('count-splitter').textContent = counts.splitter;
    }
    
    clearCanvas() {
        this.lightRaysGroup.innerHTML = '';
        this.opticalElementsGroup.innerHTML = '';
        this.laserSourceGroup.innerHTML = '';
        this.targetsGroup.innerHTML = '';
    }
    
    drawGrid() {
        const gridGroup = document.getElementById('grid-lines');
        gridGroup.innerHTML = '';
        
        const gridSize = 50;
        const width = 800;
        const height = 600;
        
        for (let x = 0; x <= width; x += gridSize) {
            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', x);
            line.setAttribute('y1', 0);
            line.setAttribute('x2', x);
            line.setAttribute('y2', height);
            line.setAttribute('stroke', '#4a4a6a');
            line.setAttribute('stroke-width', 1);
            gridGroup.appendChild(line);
        }
        
        for (let y = 0; y <= height; y += gridSize) {
            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', 0);
            line.setAttribute('y1', y);
            line.setAttribute('x2', width);
            line.setAttribute('y2', y);
            line.setAttribute('stroke', '#4a4a6a');
            line.setAttribute('stroke-width', 1);
            gridGroup.appendChild(line);
        }
    }
    
    drawLaserSource(laser) {
        const group = this.laserSourceGroup;
        const container = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        container.setAttribute('data-laser', 'true');
        
        const body = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        body.setAttribute('x', laser.x - 20);
        body.setAttribute('y', laser.y - 15);
        body.setAttribute('width', 40);
        body.setAttribute('height', 30);
        body.setAttribute('fill', '#ff6b6b');
        body.setAttribute('stroke', '#c92a2a');
        body.setAttribute('stroke-width', 2);
        body.setAttribute('rx', 5);
        container.appendChild(body);
        
        const angleRad = laser.angle * Math.PI / 180;
        const emitterX = laser.x + Math.cos(angleRad) * 20;
        const emitterY = laser.y + Math.sin(angleRad) * 20;
        
        const emitter = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        emitter.setAttribute('cx', emitterX);
        emitter.setAttribute('cy', emitterY);
        emitter.setAttribute('r', 6);
        emitter.setAttribute('fill', '#FF0000');
        emitter.setAttribute('filter', 'url(#glow)');
        container.appendChild(emitter);
        
        const dirEndX = laser.x + Math.cos(angleRad) * 35;
        const dirEndY = laser.y + Math.sin(angleRad) * 35;
        
        const dirLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        dirLine.setAttribute('x1', laser.x);
        dirLine.setAttribute('y1', laser.y);
        dirLine.setAttribute('x2', dirEndX);
        dirLine.setAttribute('y2', dirEndY);
        dirLine.setAttribute('stroke', '#FF0000');
        dirLine.setAttribute('stroke-width', 3);
        dirLine.setAttribute('filter', 'url(#glow)');
        container.appendChild(dirLine);
        
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', laser.x);
        circle.setAttribute('cy', laser.y);
        circle.setAttribute('r', 8);
        circle.setAttribute('fill', 'transparent');
        circle.setAttribute('stroke', 'transparent');
        container.appendChild(circle);
        
        group.appendChild(container);
    }
    
    drawTarget(target) {
        const group = this.targetsGroup;
        const targetGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        targetGroup.setAttribute('data-target-x', target.x);
        targetGroup.setAttribute('data-target-y', target.y);
        
        const outerCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        outerCircle.setAttribute('cx', target.x);
        outerCircle.setAttribute('cy', target.y);
        outerCircle.setAttribute('r', 25);
        outerCircle.setAttribute('fill', 'none');
        outerCircle.setAttribute('stroke', '#ff6b6b');
        outerCircle.setAttribute('stroke-width', 3);
        outerCircle.setAttribute('class', 'target-circle target-pulse');
        targetGroup.appendChild(outerCircle);
        
        const midCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        midCircle.setAttribute('cx', target.x);
        midCircle.setAttribute('cy', target.y);
        midCircle.setAttribute('r', 15);
        midCircle.setAttribute('fill', 'none');
        midCircle.setAttribute('stroke', '#ff6b6b');
        midCircle.setAttribute('stroke-width', 2);
        midCircle.setAttribute('opacity', 0.6);
        targetGroup.appendChild(midCircle);
        
        const innerCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        innerCircle.setAttribute('cx', target.x);
        innerCircle.setAttribute('cy', target.y);
        innerCircle.setAttribute('r', 8);
        innerCircle.setAttribute('fill', '#ff6b6b');
        innerCircle.setAttribute('class', 'target-inner');
        targetGroup.appendChild(innerCircle);
        
        group.appendChild(targetGroup);
    }
    
    createOpticalElement(type, x, y, rotation = 0) {
        const element = {
            type: type,
            x: x,
            y: y,
            rotation: rotation,
            id: Date.now() + Math.random()
        };
        
        this.opticalElements.push(element);
        this.renderOpticalElement(element);
        this.updateLightRays();
        
        if (!this.isEditorMode) {
            this.updateToolCountDisplay();
        }
        
        return element;
    }
    
    updateToolCountDisplay() {
        if (!this.currentLevelData) return;
        
        const available = {};
        this.currentLevelData.availableElements.forEach(e => {
            available[e.type] = e.count;
        });
        
        const used = {};
        this.opticalElements.forEach(e => {
            used[e.type] = (used[e.type] || 0) + 1;
        });
        
        document.getElementById('count-mirror').textContent = 
            (available.mirror || 0) - (used.mirror || 0);
        document.getElementById('count-prism').textContent = 
            (available.prism || 0) - (used.prism || 0);
        document.getElementById('count-splitter').textContent = 
            (available.splitter || 0) - (used.splitter || 0);
    }
    
    renderOpticalElement(element) {
        let elementGroup;
        
        switch (element.type) {
            case 'mirror':
                elementGroup = this.renderMirror(element);
                break;
            case 'prism':
                elementGroup = this.renderPrism(element);
                break;
            case 'splitter':
                elementGroup = this.renderSplitter(element);
                break;
        }
        
        if (elementGroup) {
            elementGroup.setAttribute('data-element-id', element.id);
        }
    }
    
    renderMirror(element) {
        const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        group.setAttribute('transform', `translate(${element.x}, ${element.y}) rotate(${element.rotation})`);
        
        const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rect.setAttribute('x', -40);
        rect.setAttribute('y', -5);
        rect.setAttribute('width', 80);
        rect.setAttribute('height', 10);
        rect.setAttribute('fill', '#4CAF50');
        rect.setAttribute('stroke', '#2E7D32');
        rect.setAttribute('stroke-width', 2);
        rect.setAttribute('rx', 2);
        rect.setAttribute('class', 'optical-element');
        rect.setAttribute('data-element-id', element.id);
        group.appendChild(rect);
        
        const surface = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        surface.setAttribute('x1', -35);
        surface.setAttribute('y1', -4);
        surface.setAttribute('x2', 35);
        surface.setAttribute('y2', -4);
        surface.setAttribute('stroke', '#81C784');
        surface.setAttribute('stroke-width', 2);
        surface.setAttribute('stroke-linecap', 'round');
        group.appendChild(surface);
        
        this.addRotationHandles(group, element);
        
        this.opticalElementsGroup.appendChild(group);
        return group;
    }
    
    renderPrism(element) {
        const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        group.setAttribute('transform', `translate(${element.x}, ${element.y}) rotate(${element.rotation})`);
        
        const size = 40;
        const points = [
            [0, -size],
            [-size * Math.cos(Math.PI/6), size * Math.sin(Math.PI/6)],
            [size * Math.cos(Math.PI/6), size * Math.sin(Math.PI/6)]
        ].map(p => p.join(',')).join(' ');
        
        const polygon = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
        polygon.setAttribute('points', points);
        polygon.setAttribute('fill', '#2196F3');
        polygon.setAttribute('stroke', '#1565C0');
        polygon.setAttribute('stroke-width', 2);
        polygon.setAttribute('fill-opacity', 0.7);
        polygon.setAttribute('class', 'optical-element');
        polygon.setAttribute('data-element-id', element.id);
        group.appendChild(polygon);
        
        this.addRotationHandles(group, element);
        
        this.opticalElementsGroup.appendChild(group);
        return group;
    }
    
    renderSplitter(element) {
        const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        group.setAttribute('transform', `translate(${element.x}, ${element.y}) rotate(${element.rotation})`);
        
        const size = 30;
        
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', -size);
        line.setAttribute('y1', 0);
        line.setAttribute('x2', size);
        line.setAttribute('y2', 0);
        line.setAttribute('stroke', '#FF9800');
        line.setAttribute('stroke-width', 4);
        line.setAttribute('stroke-linecap', 'round');
        line.setAttribute('class', 'optical-element');
        line.setAttribute('data-element-id', element.id);
        group.appendChild(line);
        
        const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rect.setAttribute('x', -size);
        rect.setAttribute('y', -size);
        rect.setAttribute('width', size * 2);
        rect.setAttribute('height', size * 2);
        rect.setAttribute('fill', 'none');
        rect.setAttribute('stroke', '#EF6C00');
        rect.setAttribute('stroke-width', 2);
        rect.setAttribute('transform', 'rotate(45)');
        group.appendChild(rect);
        
        this.addRotationHandles(group, element);
        
        this.opticalElementsGroup.appendChild(group);
        return group;
    }
    
    addRotationHandles(group, element) {
        const handleRadius = 8;
        const positions = [
            { x: 50, y: 0, angle: 0 },
            { x: -50, y: 0, angle: 180 }
        ];
        
        positions.forEach(pos => {
            const handle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            handle.setAttribute('cx', pos.x);
            handle.setAttribute('cy', pos.y);
            handle.setAttribute('r', handleRadius);
            handle.setAttribute('fill', '#FFD700');
            handle.setAttribute('stroke', '#FFA500');
            handle.setAttribute('stroke-width', 2);
            handle.setAttribute('class', 'rotate-handle');
            handle.setAttribute('data-element-id', element.id);
            handle.setAttribute('data-rotate', 'true');
            group.appendChild(handle);
        });
    }
    
    updateLightRays() {
        this.lightRaysGroup.innerHTML = '';
        
        let level;
        if (this.currentLevelType === 'official') {
            const levels = this.getOfficialLevels();
            level = levels.find(l => l.id === this.currentLevel);
        } else if (this.currentCustomLevelIndex >= 0) {
            level = this.customLevels[this.currentCustomLevelIndex];
        } else if (this.isEditorMode) {
            level = {
                laser: this.editorLaser,
                targets: this.editorTargets
            };
        }
        
        if (!level || !level.laser) return;
        
        const startX = level.laser.x;
        const startY = level.laser.y;
        const angle = level.laser.angle;
        
        this.resetTargets();
        
        this.rayTraceState = {
            maxDepth: 12,
            maxRays: 30,
            raysTraced: 0,
            pathHistory: []
        };
        
        this.traceLightRay(startX, startY, angle, 0, '#FF0000');
        
        this.checkVictory();
    }
    
    isPointInHistory(x, y, elementId) {
        if (!this.rayTraceState) return false;
        const tolerance = 5;
        return this.rayTraceState.pathHistory.some(point => 
            Math.abs(point.x - x) < tolerance && 
            Math.abs(point.y - y) < tolerance &&
            point.elementId === elementId
        );
    }
    
    addPointToHistory(x, y, elementId) {
        if (!this.rayTraceState) return;
        this.rayTraceState.pathHistory.push({ x, y, elementId });
        if (this.rayTraceState.pathHistory.length > 50) {
            this.rayTraceState.pathHistory.shift();
        }
    }
    
    traceLightRay(startX, startY, angle, depth, color = '#FF0000') {
        if (!this.rayTraceState) return;
        const state = this.rayTraceState;
        
        if (depth > state.maxDepth) return;
        
        if (state.raysTraced >= state.maxRays) return;
        state.raysTraced++;
        
        const angleRad = angle * Math.PI / 180;
        const dirX = Math.cos(angleRad);
        const dirY = Math.sin(angleRad);
        
        const intersections = this.findIntersections(startX, startY, dirX, dirY);
        
        if (intersections.length === 0) {
            this.drawRaySegmentWithTrail(startX, startY, 
                startX + dirX * 1000, 
                startY + dirY * 1000,
                color, angle);
            return;
        }
        
        const closest = intersections[0];
        
        if (closest.element) {
            if (this.isPointInHistory(closest.x, closest.y, closest.element.id)) {
                return;
            }
            this.addPointToHistory(closest.x, closest.y, closest.element.id);
        }
        
        this.drawRaySegmentWithTrail(startX, startY, closest.x, closest.y, color, angle);
        
        if (closest.type === 'target') {
            this.hitTarget(closest.target);
            return;
        }
        
        if (closest.type === 'element') {
            switch (closest.element.type) {
                case 'mirror':
                    const reflectedAngle = this.reflect(angle, closest.element.rotation);
                    this.traceLightRay(closest.x, closest.y, reflectedAngle, depth + 1, color);
                    break;
                    
                case 'prism':
                    const prismAngle = this.getPrismRefraction(angle, closest.element.rotation);
                    this.traceLightRay(closest.x, closest.y, prismAngle, depth + 1, color);
                    break;
                    
                case 'splitter':
                    if (depth < 8) {
                        const reflectedAngle2 = this.reflect(angle, closest.element.rotation + 45);
                        this.traceLightRay(closest.x, closest.y, reflectedAngle2, depth + 1, '#FF6600');
                        
                        this.traceLightRay(closest.x, closest.y, angle, depth + 1, '#FF6699');
                    }
                    break;
            }
        }
    }
    
    drawRaySegmentWithTrail(x1, y1, x2, y2, color, angle) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        const len = Math.sqrt(dx * dx + dy * dy);
        
        const dirX = dx / len;
        const dirY = dy / len;
        
        let gradientId = 'laser-gradient-red';
        if (color === '#FF6600') {
            gradientId = 'laser-gradient-orange';
        } else if (color === '#FF6699') {
            gradientId = 'laser-gradient-pink';
        }
        
        const glow = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        glow.setAttribute('x1', x1);
        glow.setAttribute('y1', y1);
        glow.setAttribute('x2', x2);
        glow.setAttribute('y2', y2);
        glow.setAttribute('stroke', color);
        glow.setAttribute('stroke-width', 8);
        glow.setAttribute('opacity', 0.2);
        glow.setAttribute('stroke-linecap', 'round');
        this.lightRaysGroup.appendChild(glow);
        
        const trail = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        trail.setAttribute('x1', x1);
        trail.setAttribute('y1', y1);
        trail.setAttribute('x2', x2);
        trail.setAttribute('y2', y2);
        trail.setAttribute('stroke', color);
        trail.setAttribute('stroke-width', 4);
        trail.setAttribute('opacity', 0.5);
        trail.setAttribute('stroke-linecap', 'round');
        trail.setAttribute('filter', 'url(#glow)');
        this.lightRaysGroup.appendChild(trail);
        
        const main = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        main.setAttribute('x1', x1);
        main.setAttribute('y1', y1);
        main.setAttribute('x2', x2);
        main.setAttribute('y2', y2);
        main.setAttribute('stroke', color);
        main.setAttribute('stroke-width', 2);
        main.setAttribute('stroke-linecap', 'round');
        main.setAttribute('filter', 'url(#glow-strong)');
        this.lightRaysGroup.appendChild(main);
        
        this.drawTrailParticles(x1, y1, x2, y2, color);
    }
    
    drawTrailParticles(x1, y1, x2, y2, color) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        const len = Math.sqrt(dx * dx + dy * dy);
        
        const particleCount = Math.min(Math.floor(len / 30), 8);
        
        for (let i = 1; i <= particleCount; i++) {
            const t = i / (particleCount + 1);
            const px = x1 + dx * t;
            const py = y1 + dy * t;
            
            const particle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            particle.setAttribute('cx', px);
            particle.setAttribute('cy', py);
            particle.setAttribute('r', 2);
            particle.setAttribute('fill', color);
            particle.setAttribute('opacity', 0.6);
            this.lightRaysGroup.appendChild(particle);
        }
    }
    
    findIntersections(startX, startY, dirX, dirY) {
        const intersections = [];
        
        let elementsToCheck = this.opticalElements;
        if (this.isEditorMode) {
            elementsToCheck = this.editorPlacedElements;
        }
        
        elementsToCheck.forEach(element => {
            const intersection = this.checkElementIntersection(startX, startY, dirX, dirY, element);
            if (intersection) {
                const dist = Math.sqrt(
                    Math.pow(intersection.x - startX, 2) + 
                    Math.pow(intersection.y - startY, 2)
                );
                if (dist > 1) {
                    intersections.push({
                        ...intersection,
                        distance: dist,
                        type: 'element',
                        element: element
                    });
                }
            }
        });
        
        let targets = [];
        if (this.currentLevelType === 'official') {
            const levels = this.getOfficialLevels();
            const level = levels.find(l => l.id === this.currentLevel);
            targets = level ? level.targets : [];
        } else if (this.currentCustomLevelIndex >= 0) {
            targets = this.customLevels[this.currentCustomLevelIndex]?.targets || [];
        } else if (this.isEditorMode) {
            targets = this.editorTargets || [];
        }
        
        targets.forEach((target, index) => {
            const intersection = this.checkTargetIntersection(startX, startY, dirX, dirY, target);
            if (intersection) {
                const dist = Math.sqrt(
                    Math.pow(intersection.x - startX, 2) + 
                    Math.pow(intersection.y - startY, 2)
                );
                if (dist > 1) {
                    intersections.push({
                        ...intersection,
                        distance: dist,
                        type: 'target',
                        target: { ...target, index }
                    });
                }
            }
        });
        
        intersections.sort((a, b) => a.distance - b.distance);
        
        return intersections;
    }
    
    checkElementIntersection(startX, startY, dirX, dirY, element) {
        switch (element.type) {
            case 'mirror':
                return this.checkMirrorIntersection(startX, startY, dirX, dirY, element);
            case 'prism':
                return this.checkPrismIntersection(startX, startY, dirX, dirY, element);
            case 'splitter':
                return this.checkSplitterIntersection(startX, startY, dirX, dirY, element);
            default:
                return null;
        }
    }
    
    checkMirrorIntersection(startX, startY, dirX, dirY, element) {
        const rotationRad = element.rotation * Math.PI / 180;
        const cos = Math.cos(rotationRad);
        const sin = Math.sin(rotationRad);
        
        const length = 80;
        const x1 = element.x - (length / 2) * cos;
        const y1 = element.y - (length / 2) * sin;
        const x2 = element.x + (length / 2) * cos;
        const y2 = element.y + (length / 2) * sin;
        
        return this.lineLineIntersection(startX, startY, dirX, dirY, x1, y1, x2, y2);
    }
    
    checkPrismIntersection(startX, startY, dirX, dirY, element) {
        const rotationRad = element.rotation * Math.PI / 180;
        const size = 40;
        
        const vertices = [
            { x: 0, y: -size },
            { x: -size * Math.cos(Math.PI/6), y: size * Math.sin(Math.PI/6) },
            { x: size * Math.cos(Math.PI/6), y: size * Math.sin(Math.PI/6) }
        ].map(v => ({
            x: element.x + v.x * Math.cos(rotationRad) - v.y * Math.sin(rotationRad),
            y: element.y + v.x * Math.sin(rotationRad) + v.y * Math.cos(rotationRad)
        }));
        
        let closest = null;
        let minDist = Infinity;
        
        for (let i = 0; i < 3; i++) {
            const v1 = vertices[i];
            const v2 = vertices[(i + 1) % 3];
            
            const intersection = this.lineLineIntersection(
                startX, startY, dirX, dirY,
                v1.x, v1.y, v2.x, v2.y
            );
            
            if (intersection) {
                const dist = Math.sqrt(
                    Math.pow(intersection.x - startX, 2) + 
                    Math.pow(intersection.y - startY, 2)
                );
                if (dist > 1 && dist < minDist) {
                    minDist = dist;
                    closest = intersection;
                }
            }
        }
        
        return closest;
    }
    
    checkSplitterIntersection(startX, startY, dirX, dirY, element) {
        const rotationRad = (element.rotation + 45) * Math.PI / 180;
        const cos = Math.cos(rotationRad);
        const sin = Math.sin(rotationRad);
        
        const size = 30;
        const x1 = element.x - size * cos;
        const y1 = element.y - size * sin;
        const x2 = element.x + size * cos;
        const y2 = element.y + size * sin;
        
        return this.lineLineIntersection(startX, startY, dirX, dirY, x1, y1, x2, y2);
    }
    
    checkTargetIntersection(startX, startY, dirX, dirY, target) {
        const radius = 25;
        
        const dx = target.x - startX;
        const dy = target.y - startY;
        
        const t = dx * dirX + dy * dirY;
        
        if (t <= 0) return null;
        
        const closestX = startX + t * dirX;
        const closestY = startY + t * dirY;
        
        const distToCenter = Math.sqrt(
            Math.pow(closestX - target.x, 2) + 
            Math.pow(closestY - target.y, 2)
        );
        
        if (distToCenter <= radius) {
            const offset = Math.sqrt(radius * radius - distToCenter * distToCenter);
            const entryT = t - offset;
            
            if (entryT > 0) {
                return {
                    x: startX + entryT * dirX,
                    y: startY + entryT * dirY
                };
            }
        }
        
        return null;
    }
    
    lineLineIntersection(startX, startY, dirX, dirY, x1, y1, x2, y2) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        
        const denom = dirX * dy - dirY * dx;
        if (Math.abs(denom) < 0.0001) return null;
        
        const t = ((x1 - startX) * dy - (y1 - startY) * dx) / denom;
        const u = ((x1 - startX) * dirY - (y1 - startY) * dirX) / denom;
        
        if (t > 0 && u >= 0 && u <= 1) {
            return {
                x: startX + t * dirX,
                y: startY + t * dirY
            };
        }
        
        return null;
    }
    
    reflect(angle, surfaceAngle) {
        const angleRad = angle * Math.PI / 180;
        const surfaceRad = surfaceAngle * Math.PI / 180;
        
        const normalRad = surfaceRad + Math.PI / 2;
        
        const dirX = Math.cos(angleRad);
        const dirY = Math.sin(angleRad);
        
        const normalX = Math.cos(normalRad);
        const normalY = Math.sin(normalRad);
        
        const dot = dirX * normalX + dirY * normalY;
        const reflectX = dirX - 2 * dot * normalX;
        const reflectY = dirY - 2 * dot * normalY;
        
        let reflectedAngle = Math.atan2(reflectY, reflectX) * 180 / Math.PI;
        if (reflectedAngle < 0) reflectedAngle += 360;
        
        return reflectedAngle;
    }
    
    getPrismRefraction(angle, rotation) {
        const baseDeflection = 30;
        
        const angleDiff = Math.abs(angle - rotation);
        const modifier = 1 - Math.min(angleDiff, 90) / 90;
        
        let deflectedAngle = angle + baseDeflection * modifier;
        
        deflectedAngle = deflectedAngle % 360;
        if (deflectedAngle < 0) deflectedAngle += 360;
        
        return deflectedAngle;
    }
    
    drawRaySegment(x1, y1, x2, y2, color = '#FF0000') {
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', x1);
        line.setAttribute('y1', y1);
        line.setAttribute('x2', x2);
        line.setAttribute('y2', y2);
        line.setAttribute('stroke', color);
        line.setAttribute('stroke-width', 2);
        line.setAttribute('class', 'laser-beam');
        this.lightRaysGroup.appendChild(line);
    }
    
    resetTargets() {
        const targets = this.targetsGroup.querySelectorAll('g');
        targets.forEach(target => {
            const circles = target.querySelectorAll('circle');
            circles.forEach(circle => {
                circle.classList.remove('target-hit');
                if (circle.classList.contains('target-inner')) {
                    circle.setAttribute('fill', '#ff6b6b');
                } else {
                    circle.setAttribute('stroke', '#ff6b6b');
                    circle.setAttribute('fill', 'none');
                }
            });
        });
    }
    
    hitTarget(target) {
        const targets = this.targetsGroup.querySelectorAll('g');
        targets.forEach(targetGroup => {
            const tx = parseFloat(targetGroup.getAttribute('data-target-x'));
            const ty = parseFloat(targetGroup.getAttribute('data-target-y'));
            
            if (Math.abs(tx - target.x) < 1 && Math.abs(ty - target.y) < 1) {
                const circles = targetGroup.querySelectorAll('circle');
                circles.forEach(circle => {
                    circle.classList.add('target-hit');
                    circle.setAttribute('fill', '#43e97b');
                    circle.setAttribute('stroke', '#43e97b');
                });
            }
        });
    }
    
    checkVictory() {
        if (this.isEditorMode) return;
        
        let targets = [];
        if (this.currentLevelType === 'official') {
            const levels = this.getOfficialLevels();
            const level = levels.find(l => l.id === this.currentLevel);
            targets = level ? level.targets : [];
        } else if (this.currentCustomLevelIndex >= 0) {
            targets = this.customLevels[this.currentCustomLevelIndex]?.targets || [];
        }
        
        const targetGroups = this.targetsGroup.querySelectorAll('g');
        let allHit = true;
        
        targetGroups.forEach(target => {
            const innerCircle = target.querySelector('.target-inner');
            if (!innerCircle || !innerCircle.classList.contains('target-hit')) {
                allHit = false;
            }
        });
        
        if (allHit && targetGroups.length > 0) {
            this.onVictory();
        }
    }
    
    calculateScoreAndStars() {
        const level = this.currentLevelData;
        if (!level) {
            return { score: 0, stars: 0, details: '' };
        }
        
        const timeBonus = Math.max(0, 600 - this.timer);
        const elementCount = this.opticalElements.length;
        const elementBonus = Math.max(0, (level.parElements - elementCount) * 50);
        
        let stars = 1;
        if (this.timer <= level.parTimes.three && elementCount <= level.parElements) {
            stars = 3;
        } else if (this.timer <= level.parTimes.two && elementCount <= level.parElements + 1) {
            stars = 2;
        }
        
        const baseScore = 1000;
        const timeMultiplier = stars === 3 ? 2 : stars === 2 ? 1.5 : 1;
        const score = Math.floor(baseScore * timeMultiplier + timeBonus + elementBonus);
        
        let details = `用时: ${this.formatTime(this.timer)} (3星≤${this.formatTime(level.parTimes.three)}, 2星≤${this.formatTime(level.parTimes.two)})`;
        details += `<br>使用元件: ${elementCount}个 (标准: ${level.parElements}个)`;
        details += `<br>基础分: ${baseScore} | 时间加成: ${timeBonus} | 元件奖励: ${elementBonus}`;
        
        return { score, stars, details };
    }
    
    updateStarDisplay() {
        const starDisplay = document.getElementById('star-display');
        const levelKey = this.currentLevelType === 'official' 
            ? `level_${this.currentLevel}`
            : `custom_${this.currentCustomLevelIndex}`;
        
        const stars = this.levelStars[levelKey] || 0;
        
        if (stars > 0) {
            starDisplay.classList.remove('hidden');
            for (let i = 1; i <= 3; i++) {
                const star = document.getElementById(`star-${i}`);
                if (i <= stars) {
                    star.classList.add('active');
                } else {
                    star.classList.remove('active');
                }
            }
        } else {
            starDisplay.classList.add('hidden');
        }
    }
    
    onVictory() {
        this.stopTimer();
        
        const { score, stars, details } = this.calculateScoreAndStars();
        
        const levelKey = this.currentLevelType === 'official' 
            ? `level_${this.currentLevel}`
            : `custom_${this.currentCustomLevelIndex}`;
        
        if (!this.bestTimes[levelKey] || this.timer < this.bestTimes[levelKey]) {
            this.bestTimes[levelKey] = this.timer;
            this.saveBestTimes();
        }
        
        if (!this.levelStars[levelKey] || stars > this.levelStars[levelKey]) {
            this.levelStars[levelKey] = stars;
            this.saveLevelStars();
        }
        
        if (this.currentLevelType === 'official') {
            this.levelCompleted[this.currentLevel] = true;
            this.saveLevelProgress();
        }
        
        this.showVictoryModal(score, stars, details);
    }
    
    showVictoryModal(score, stars, details) {
        const modal = document.getElementById('victory-modal');
        const timeDisplay = document.getElementById('victory-time');
        const bestTimeDisplay = document.getElementById('victory-best-time');
        const scoreDisplay = document.getElementById('victory-score');
        const detailsDisplay = document.getElementById('rating-details');
        const nextLevelBtn = document.getElementById('next-level-btn');
        
        const currentTime = this.formatTime(this.timer);
        timeDisplay.textContent = `用时: ${currentTime}`;
        
        scoreDisplay.textContent = `得分: ${score}`;
        detailsDisplay.innerHTML = details;
        
        const levelKey = this.currentLevelType === 'official' 
            ? `level_${this.currentLevel}`
            : `custom_${this.currentCustomLevelIndex}`;
        const bestTime = this.bestTimes[levelKey];
        bestTimeDisplay.textContent = `最佳时间: ${this.formatTime(bestTime)}`;
        
        for (let i = 1; i <= 3; i++) {
            const star = document.getElementById(`v-star-${i}`);
            if (i <= stars) {
                star.classList.add('active');
            } else {
                star.classList.remove('active');
            }
        }
        
        if (this.currentLevelType !== 'official' || this.currentLevel >= this.totalLevels) {
            nextLevelBtn.style.display = 'none';
        } else {
            nextLevelBtn.style.display = 'inline-block';
        }
        
        modal.classList.remove('hidden');
    }
    
    hideVictoryModal() {
        const modal = document.getElementById('victory-modal');
        modal.classList.add('hidden');
    }
    
    formatTime(seconds) {
        if (seconds === undefined || seconds === null || isNaN(seconds)) {
            return '--:--';
        }
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    
    startToolDrag(e, item) {
        if (this.isEditorMode) return;
        
        const type = item.getAttribute('data-type');
        if (!type) return;
        
        if (!this.currentLevelData) return;
        
        const available = {};
        this.currentLevelData.availableElements.forEach(e => {
            available[e.type] = e.count;
        });
        
        const used = {};
        this.opticalElements.forEach(e => {
            used[e.type] = (used[e.type] || 0) + 1;
        });
        
        if ((available[type] || 0) - (used[type] || 0) <= 0) {
            return;
        }
        
        this.currentToolType = type;
        this.isDraggingTool = true;
        
        const svgPoint = this.getSVGPoint(e);
        this.tempElement = this.createOpticalElement(type, svgPoint.x, svgPoint.y, 0);
        this.selectedElement = this.tempElement;
    }
    
    getSVGPoint(e) {
        const rect = this.svg.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const point = this.svg.createSVGPoint();
        point.x = x;
        point.y = y;
        
        const svgMatrix = this.svg.getScreenCTM().inverse();
        const svgPoint = point.matrixTransform(svgMatrix);
        
        return svgPoint;
    }
    
    handleMouseMove(e) {
        const svgPoint = this.getSVGPoint(e);
        
        if (this.isDraggingTool && this.tempElement) {
            this.clampElementPosition(this.tempElement);
            this.tempElement.x = svgPoint.x;
            this.tempElement.y = svgPoint.y;
            this.updateElementPosition(this.tempElement);
            this.updateLightRays();
        } else if (this.isDragging && this.selectedElement) {
            this.selectedElement.x = svgPoint.x - this.dragOffset.x;
            this.selectedElement.y = svgPoint.y - this.dragOffset.y;
            this.updateElementPosition(this.selectedElement);
            this.updateLightRays();
        } else if (this.isRotating && this.selectedElement) {
            const dx = svgPoint.x - this.selectedElement.x;
            const dy = svgPoint.y - this.selectedElement.y;
            let angle = Math.atan2(dy, dx) * 180 / Math.PI;
            angle = Math.round(angle / 15) * 15;
            this.selectedElement.rotation = angle;
            this.updateElementPosition(this.selectedElement);
            this.updateLightRays();
        } else if (this.isEditorDragging && this.editorDraggedElement) {
            const elem = this.editorDraggedElement;
            if (elem.type === 'laser') {
                this.editorLaser.x = svgPoint.x - this.dragOffset.x;
                this.editorLaser.y = svgPoint.y - this.dragOffset.y;
                this.redrawEditorCanvas();
            } else if (elem.type === 'target') {
                const index = elem.index;
                if (this.editorTargets[index]) {
                    this.editorTargets[index].x = svgPoint.x - this.dragOffset.x;
                    this.editorTargets[index].y = svgPoint.y - this.dragOffset.y;
                    this.redrawEditorCanvas();
                }
            } else if (elem.type === 'element') {
                const index = elem.index;
                if (this.editorPlacedElements[index]) {
                    this.editorPlacedElements[index].x = svgPoint.x - this.dragOffset.x;
                    this.editorPlacedElements[index].y = svgPoint.y - this.dragOffset.y;
                    this.redrawEditorCanvas();
                }
            }
        } else if (this.isEditorRotating && this.editorRotatedElement) {
            const elem = this.editorRotatedElement;
            const dx = svgPoint.x - elem.x;
            const dy = svgPoint.y - elem.y;
            let angle = Math.atan2(dy, dx) * 180 / Math.PI;
            angle = Math.round(angle / 15) * 15;
            
            if (elem.type === 'laser') {
                this.editorLaser.angle = angle;
                this.redrawEditorCanvas();
            } else if (elem.type === 'element') {
                const index = elem.index;
                if (this.editorPlacedElements[index]) {
                    this.editorPlacedElements[index].rotation = angle;
                    this.redrawEditorCanvas();
                }
            }
        }
    }
    
    handleMouseUp(e) {
        if (this.isDraggingTool) {
            this.isDraggingTool = false;
            this.tempElement = null;
        }
        
        if (this.isDragging) {
            this.isDragging = false;
            this.selectedElement = null;
        }
        
        if (this.isRotating) {
            this.isRotating = false;
            this.selectedElement = null;
        }
        
        if (this.isEditorDragging) {
            this.isEditorDragging = false;
            this.editorDraggedElement = null;
        }
        
        if (this.isEditorRotating) {
            this.isEditorRotating = false;
            this.editorRotatedElement = null;
        }
        
        if (this.isEditorMode) {
            this.handleEditorClick(e);
            return;
        }
        
        const target = e.target;
        if (target.classList.contains('optical-element') || target.classList.contains('rotate-handle')) {
            const elementId = target.getAttribute('data-element-id');
            const element = this.opticalElements.find(e => e.id == elementId);
            
            if (element) {
                if (target.classList.contains('rotate-handle')) {
                    this.isRotating = true;
                    this.selectedElement = element;
                } else {
                    this.isDragging = true;
                    this.selectedElement = element;
                    
                    const svgPoint = this.getSVGPoint(e);
                    this.dragOffset = {
                        x: svgPoint.x - element.x,
                        y: svgPoint.y - element.y
                    };
                }
            }
        }
    }
    
    clampElementPosition(element) {
        const canvasWidth = 800;
        const canvasHeight = 600;
        const margin = 50;
        
        element.x = Math.max(margin, Math.min(canvasWidth - margin, element.x));
        element.y = Math.max(margin, Math.min(canvasHeight - margin, element.y));
    }
    
    updateElementPosition(element) {
        this.clampElementPosition(element);
        
        const elementGroups = this.opticalElementsGroup.querySelectorAll('g');
        elementGroups.forEach(group => {
            const id = group.getAttribute('data-element-id');
            if (id && parseFloat(id) === element.id) {
                group.setAttribute('transform', `translate(${element.x}, ${element.y}) rotate(${element.rotation})`);
            }
        });
    }
    
    toggleEditorMode() {
        this.isEditorMode = !this.isEditorMode;
        
        const btn = document.getElementById('editor-mode-btn');
        const gameToolbar = document.getElementById('game-toolbar');
        const editorToolbar = document.getElementById('editor-toolbar');
        const title = document.getElementById('game-title');
        
        if (this.isEditorMode) {
            btn.classList.add('active');
            btn.textContent = '退出编辑';
            gameToolbar.classList.add('hidden');
            editorToolbar.classList.remove('hidden');
            title.textContent = '光线折射解谜 - 关卡编辑器';
            
            this.stopTimer();
            this.clearCanvas();
            this.initEditor();
        } else {
            btn.classList.remove('active');
            btn.textContent = '关卡编辑';
            gameToolbar.classList.remove('hidden');
            editorToolbar.classList.add('hidden');
            title.textContent = '光线折射解谜';
            
            this.loadLevel(1, 'official');
        }
    }
    
    initEditor() {
        this.editorLaser = { x: 100, y: 300, angle: 0 };
        this.editorTargets = [{ x: 700, y: 300 }];
        this.editorPlacedElements = [];
        this.editorAvailableElements = {
            mirror: 0,
            prism: 0,
            splitter: 0
        };
        this.editorTool = null;
        this.isEditorDragging = false;
        this.isEditorRotating = false;
        
        this.updateEditorCounts();
        this.redrawEditorCanvas();
    }
    
    updateEditorCounts() {
        document.getElementById('editor-mirror-count').textContent = this.editorAvailableElements.mirror;
        document.getElementById('editor-prism-count').textContent = this.editorAvailableElements.prism;
        document.getElementById('editor-splitter-count').textContent = this.editorAvailableElements.splitter;
    }
    
    redrawEditorCanvas() {
        this.clearCanvas();
        
        if (this.editorLaser) {
            this.drawLaserSource(this.editorLaser);
        }
        
        this.editorTargets.forEach(target => {
            this.drawTarget(target);
        });
        
        this.editorPlacedElements.forEach(element => {
            this.renderEditorElement(element);
        });
        
        this.updateLightRays();
        this.drawGrid();
    }
    
    renderEditorElement(element) {
        let elementGroup;
        
        switch (element.type) {
            case 'mirror':
                elementGroup = this.renderMirror(element);
                break;
            case 'prism':
                elementGroup = this.renderPrism(element);
                break;
            case 'splitter':
                elementGroup = this.renderSplitter(element);
                break;
        }
        
        if (elementGroup) {
            elementGroup.setAttribute('data-element-id', element.id);
            elementGroup.setAttribute('data-editor-index', element.editorIndex);
        }
    }
    
    selectEditorTool(e, tool) {
        const toolType = tool.getAttribute('data-editor-type');
        
        document.querySelectorAll('.editor-tool').forEach(t => {
            t.classList.remove('selected');
        });
        
        if (this.editorTool === toolType) {
            this.editorTool = null;
        } else {
            this.editorTool = toolType;
            tool.classList.add('selected');
        }
    }
    
    handleEditorClick(e) {
        const svgPoint = this.getSVGPoint(e);
        this.clampSVGPoint(svgPoint);
        
        const target = e.target;
        
        if (target.classList.contains('optical-element')) {
            const elementId = target.getAttribute('data-element-id');
            const element = this.editorPlacedElements.find(e => e.id == elementId);
            
            if (element) {
                this.isEditorDragging = true;
                this.editorDraggedElement = {
                    type: 'element',
                    index: this.editorPlacedElements.indexOf(element),
                    x: element.x,
                    y: element.y
                };
                this.dragOffset = {
                    x: svgPoint.x - element.x,
                    y: svgPoint.y - element.y
                };
                return;
            }
        }
        
        if (target.classList.contains('rotate-handle')) {
            const elementId = target.getAttribute('data-element-id');
            const element = this.editorPlacedElements.find(e => e.id == elementId);
            
            if (element) {
                this.isEditorRotating = true;
                this.editorRotatedElement = {
                    type: 'element',
                    index: this.editorPlacedElements.indexOf(element),
                    x: element.x,
                    y: element.y
                };
                return;
            }
        }
        
        if (target.getAttribute('data-laser') === 'true' || target.parentElement?.getAttribute('data-laser')) {
            if (e.button === 2) return;
            
            this.isEditorDragging = true;
            this.editorDraggedElement = {
                type: 'laser',
                x: this.editorLaser.x,
                y: this.editorLaser.y
            };
            this.dragOffset = {
                x: svgPoint.x - this.editorLaser.x,
                y: svgPoint.y - this.editorLaser.y
            };
            
            if (e.shiftKey) {
                this.isEditorRotating = true;
                this.editorRotatedElement = {
                    type: 'laser',
                    x: this.editorLaser.x,
                    y: this.editorLaser.y
                };
            }
            return;
        }
        
        if (target.getAttribute('data-target-x') !== null) {
            const parent = target.closest('g');
            if (parent) {
                const tx = parseFloat(parent.getAttribute('data-target-x'));
                const ty = parseFloat(parent.getAttribute('data-target-y'));
                
                const targetIndex = this.editorTargets.findIndex(t => 
                    Math.abs(t.x - tx) < 1 && Math.abs(t.y - ty) < 1
                );
                
                if (targetIndex >= 0) {
                    if (e.shiftKey) {
                        this.editorTargets.splice(targetIndex, 1);
                        this.redrawEditorCanvas();
                    } else {
                        this.isEditorDragging = true;
                        this.editorDraggedElement = {
                            type: 'target',
                            index: targetIndex
                        };
                        this.dragOffset = {
                            x: svgPoint.x - tx,
                            y: svgPoint.y - ty
                        };
                    }
                    return;
                }
            }
        }
        
        if (this.editorTool === 'laser') {
            this.editorLaser = {
                x: svgPoint.x,
                y: svgPoint.y,
                angle: 0
            };
            this.redrawEditorCanvas();
        } else if (this.editorTool === 'target') {
            const exists = this.editorTargets.some(t => 
                Math.abs(t.x - svgPoint.x) < 30 && Math.abs(t.y - svgPoint.y) < 30
            );
            
            if (!exists) {
                this.editorTargets.push({
                    x: svgPoint.x,
                    y: svgPoint.y
                });
                this.redrawEditorCanvas();
            }
        }
    }
    
    clampSVGPoint(point) {
        const margin = 50;
        point.x = Math.max(margin, Math.min(750, point.x));
        point.y = Math.max(margin, Math.min(550, point.y));
    }
    
    handleCountChange(e) {
        const btn = e.target;
        const elem = btn.getAttribute('data-elem');
        const op = btn.getAttribute('data-op');
        
        if (op === 'plus') {
            this.editorAvailableElements[elem]++;
        } else {
            if (this.editorAvailableElements[elem] > 0) {
                this.editorAvailableElements[elem]--;
            }
        }
        
        this.updateEditorCounts();
    }
    
    testEditorLevel() {
        if (!this.editorLaser) {
            alert('请先放置激光器！');
            return;
        }
        
        if (this.editorTargets.length === 0) {
            alert('请至少放置一个目标！');
            return;
        }
        
        const totalAvailable = this.editorAvailableElements.mirror + 
                               this.editorAvailableElements.prism + 
                               this.editorAvailableElements.splitter;
        
        const testLevel = {
            id: 'test',
            name: '测试关卡',
            laser: { ...this.editorLaser },
            targets: this.editorTargets.map(t => ({ ...t })),
            availableElements: [
                { type: 'mirror', count: this.editorAvailableElements.mirror },
                { type: 'prism', count: this.editorAvailableElements.prism },
                { type: 'splitter', count: this.editorAvailableElements.splitter }
            ],
            parTimes: { three: 120, two: 240, one: 480 },
            parElements: Math.max(1, totalAvailable)
        };
        
        this.tempSavedEditorState = {
            laser: { ...this.editorLaser },
            targets: this.editorTargets.map(t => ({ ...t })),
            placedElements: this.editorPlacedElements.map(e => ({ ...e })),
            availableElements: { ...this.editorAvailableElements }
        };
        
        this.currentLevelData = testLevel;
        this.opticalElements = [];
        this.editorPlacedElements.forEach(e => {
            const newElem = { ...e, id: Date.now() + Math.random() };
            this.opticalElements.push(newElem);
        });
        
        this.isEditorMode = false;
        document.getElementById('editor-mode-btn').classList.remove('active');
        document.getElementById('editor-mode-btn').textContent = '关卡编辑';
        document.getElementById('game-toolbar').classList.remove('hidden');
        document.getElementById('editor-toolbar').classList.add('hidden');
        document.getElementById('game-title').textContent = '光线折射解谜 - 测试模式';
        document.getElementById('level-display').textContent = '测试关卡';
        
        this.clearCanvas();
        this.drawLaserSource(testLevel.laser);
        testLevel.targets.forEach(t => this.drawTarget(t));
        this.opticalElements.forEach(e => this.renderOpticalElement(e));
        this.updateToolCounts(testLevel.availableElements);
        this.drawGrid();
        this.updateLightRays();
        
        this.resetTimer();
        this.startTimer();
    }
    
    saveEditorLevel() {
        if (!this.editorLaser) {
            alert('请先放置激光器！');
            return;
        }
        
        if (this.editorTargets.length === 0) {
            alert('请至少放置一个目标！');
            return;
        }
        
        const levelName = document.getElementById('editor-level-name').value.trim() || '未命名关卡';
        const author = document.getElementById('editor-author').value.trim() || '匿名玩家';
        
        const totalAvailable = this.editorAvailableElements.mirror + 
                               this.editorAvailableElements.prism + 
                               this.editorAvailableElements.splitter;
        
        const newLevel = {
            id: Date.now(),
            name: levelName,
            author: author,
            createdAt: new Date().toISOString(),
            laser: { ...this.editorLaser },
            targets: this.editorTargets.map(t => ({ ...t })),
            availableElements: [
                { type: 'mirror', count: this.editorAvailableElements.mirror },
                { type: 'prism', count: this.editorAvailableElements.prism },
                { type: 'splitter', count: this.editorAvailableElements.splitter }
            ],
            parTimes: { three: 120, two: 240, one: 480 },
            parElements: Math.max(1, totalAvailable)
        };
        
        this.customLevels.push(newLevel);
        this.saveCustomLevels();
        
        this.pendingSavedLevelIndex = this.customLevels.length - 1;
        this.pendingSavedLevelName = levelName;
        
        document.getElementById('save-level-name').textContent = `关卡: ${levelName}`;
        document.getElementById('save-success-modal').classList.remove('hidden');
    }
    
    clearEditor() {
        if (confirm('确定要清空所有内容吗？')) {
            this.initEditor();
        }
    }
    
    switchTab(e) {
        const btn = e.target;
        const tab = btn.getAttribute('data-tab');
        
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.add('hidden'));
        
        btn.classList.add('active');
        document.getElementById(`tab-${tab}`).classList.remove('hidden');
    }
    
    renderLevelButtons() {
        this.renderOfficialLevelButtons();
        this.renderCustomLevelButtons();
    }
    
    renderOfficialLevelButtons() {
        const grid = document.getElementById('official-level-grid');
        grid.innerHTML = '';
        
        const levels = this.getOfficialLevels();
        
        for (let i = 1; i <= this.totalLevels; i++) {
            const btn = document.createElement('button');
            btn.className = 'level-btn';
            
            const level = levels.find(l => l.id === i);
            let btnContent = `<span>${i}</span>`;
            
            const levelKey = `level_${i}`;
            const stars = this.levelStars[levelKey] || 0;
            
            if (stars > 0) {
                btnContent += '<div class="mini-stars">';
                for (let s = 1; s <= 3; s++) {
                    btnContent += `<span class="star ${s <= stars ? 'active' : ''}">★</span>`;
                }
                btnContent += '</div>';
            }
            
            btn.innerHTML = btnContent;
            
            if (this.levelCompleted[i]) {
                btn.classList.add('completed');
            }
            
            if (i === this.currentLevel && this.currentLevelType === 'official') {
                btn.classList.add('current');
            }
            
            const isUnlocked = i === 1 || this.levelCompleted[i - 1];
            if (!isUnlocked) {
                btn.classList.add('locked');
            }
            
            btn.addEventListener('click', () => {
                if (isUnlocked) {
                    this.loadLevel(i, 'official');
                }
            });
            
            grid.appendChild(btn);
        }
    }
    
    renderCustomLevelButtons() {
        const grid = document.getElementById('custom-level-grid');
        const emptyMsg = document.getElementById('no-custom-levels');
        
        grid.innerHTML = '';
        
        if (this.customLevels.length === 0) {
            emptyMsg.classList.remove('hidden');
            return;
        }
        
        emptyMsg.classList.add('hidden');
        
        this.customLevels.forEach((level, index) => {
            const btn = document.createElement('button');
            btn.className = 'level-btn';
            btn.innerHTML = `
                <span style="font-size:14px;">${level.name}</span>
                <span style="font-size:10px;color:#a0a0c0;">by ${level.author}</span>
            `;
            
            const levelKey = `custom_${index}`;
            const stars = this.levelStars[levelKey] || 0;
            
            if (stars > 0) {
                let starsHtml = '<div class="mini-stars">';
                for (let s = 1; s <= 3; s++) {
                    starsHtml += `<span class="star ${s <= stars ? 'active' : ''}">★</span>`;
                }
                starsHtml += '</div>';
                btn.innerHTML += starsHtml;
            }
            
            btn.addEventListener('click', () => {
                this.loadLevel(index + 1, 'custom', index);
            });
            
            grid.appendChild(btn);
        });
    }
    
    playSavedLevel() {
        document.getElementById('save-success-modal').classList.add('hidden');
        if (this.pendingSavedLevelIndex >= 0) {
            this.loadLevel(this.pendingSavedLevelIndex + 1, 'custom', this.pendingSavedLevelIndex);
        }
    }
    
    continueEditing() {
        document.getElementById('save-success-modal').classList.add('hidden');
    }
    
    resetLevel() {
        if (this.currentLevelType === 'official') {
            this.loadLevel(this.currentLevel, 'official');
        } else if (this.currentCustomLevelIndex >= 0) {
            this.loadLevel(this.currentCustomLevelIndex + 1, 'custom', this.currentCustomLevelIndex);
        }
    }
    
    nextLevel() {
        if (this.currentLevelType === 'official' && this.currentLevel < this.totalLevels) {
            this.loadLevel(this.currentLevel + 1, 'official');
        }
    }
    
    replayLevel() {
        this.hideVictoryModal();
        this.resetLevel();
    }
    
    showLevelMenu() {
        this.renderLevelButtons();
        const menu = document.getElementById('level-menu');
        menu.classList.remove('hidden');
    }
    
    hideLevelMenu() {
        const menu = document.getElementById('level-menu');
        menu.classList.add('hidden');
    }
    
    startTimer() {
        this.timerInterval = setInterval(() => {
            this.timer++;
            this.updateTimerDisplay();
        }, 1000);
    }
    
    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }
    
    resetTimer() {
        this.stopTimer();
        this.timer = 0;
        this.updateTimerDisplay();
    }
    
    updateTimerDisplay() {
        const display = document.getElementById('timer-display');
        display.textContent = `时间: ${this.formatTime(this.timer)}`;
    }
    
    loadLevelProgress() {
        const saved = localStorage.getItem('lightPuzzle_levelProgress');
        return saved ? JSON.parse(saved) : {};
    }
    
    saveLevelProgress() {
        localStorage.setItem('lightPuzzle_levelProgress', JSON.stringify(this.levelCompleted));
    }
    
    loadBestTimes() {
        const saved = localStorage.getItem('lightPuzzle_bestTimes');
        return saved ? JSON.parse(saved) : {};
    }
    
    saveBestTimes() {
        localStorage.setItem('lightPuzzle_bestTimes', JSON.stringify(this.bestTimes));
    }
    
    loadLevelStars() {
        const saved = localStorage.getItem('lightPuzzle_levelStars');
        return saved ? JSON.parse(saved) : {};
    }
    
    saveLevelStars() {
        localStorage.setItem('lightPuzzle_levelStars', JSON.stringify(this.levelStars));
    }
    
    loadCustomLevels() {
        const saved = localStorage.getItem('lightPuzzle_customLevels');
        return saved ? JSON.parse(saved) : [];
    }
    
    saveCustomLevels() {
        localStorage.setItem('lightPuzzle_customLevels', JSON.stringify(this.customLevels));
    }
}

window.addEventListener('DOMContentLoaded', () => {
    new LightPuzzleGame();
});
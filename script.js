(function () {
  "use strict";

  const svg = document.getElementById("curveSvg");
  const targetCurve = document.getElementById("targetCurve");
  const userCurve = document.getElementById("userCurve");
  const guideGroup = document.getElementById("guideGroup");
  const guideA = document.getElementById("guideA");
  const guideB = document.getElementById("guideB");
  const pointGroup = document.getElementById("pointGroup");
  const newCurveButton = document.getElementById("newCurveButton");
  const showGuides = document.getElementById("showGuides");

  const bounds = {
    minX: 50,
    maxX: 950,
    minY: 45,
    maxY: 455
  };

  const presets = [
    [
      { x: 290, y: 310 },
      { x: 520, y: 205 },
      { x: 575, y: 250 },
      { x: 465, y: 350 }
    ],
    [
      { x: 160, y: 390 },
      { x: 390, y: 70 },
      { x: 610, y: 95 },
      { x: 830, y: 360 }
    ],
    [
      { x: 135, y: 220 },
      { x: 310, y: 95 },
      { x: 685, y: 455 },
      { x: 875, y: 130 }
    ],
    [
      { x: 110, y: 330 },
      { x: 300, y: 470 },
      { x: 735, y: 40 },
      { x: 910, y: 200 }
    ]
  ];

  let targetPoints = clonePoints(presets[0]);
  let userPoints = [
    { x: 120, y: 150 },
    { x: 250, y: 440 },
    { x: 850, y: 430 },
    { x: 770, y: 45 }
  ];
  let activePoint = null;
  let presetIndex = 0;

  function clonePoints(points) {
    return points.map((point) => ({ ...point }));
  }

  function pathFrom(points) {
    return `M ${points[0].x} ${points[0].y} C ${points[1].x} ${points[1].y}, ${points[2].x} ${points[2].y}, ${points[3].x} ${points[3].y}`;
  }

  function render() {
    targetCurve.setAttribute("d", pathFrom(targetPoints));
    userCurve.setAttribute("d", pathFrom(userPoints));
    guideGroup.style.display = showGuides.checked ? "block" : "none";
    setLine(guideA, userPoints[0], userPoints[1]);
    setLine(guideB, userPoints[2], userPoints[3]);
    renderPoints();
  }

  function renderPoints() {
    pointGroup.replaceChildren();
    userPoints.forEach((point, index) => {
      const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      circle.setAttribute("class", `control-point${activePoint === index ? " dragging" : ""}`);
      circle.setAttribute("cx", point.x);
      circle.setAttribute("cy", point.y);
      circle.setAttribute("r", 13);
      circle.dataset.index = String(index);
      pointGroup.appendChild(circle);
    });
  }

  function setLine(line, start, end) {
    line.setAttribute("x1", start.x);
    line.setAttribute("y1", start.y);
    line.setAttribute("x2", end.x);
    line.setAttribute("y2", end.y);
  }

  function svgPoint(event) {
    const point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    const transformed = point.matrixTransform(svg.getScreenCTM().inverse());
    return {
      x: clamp(transformed.x, bounds.minX, bounds.maxX),
      y: clamp(transformed.y, bounds.minY, bounds.maxY)
    };
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function startDrag(event) {
    const circle = event.target.closest(".control-point");
    if (!circle) return;
    activePoint = Number(circle.dataset.index);
    svg.setPointerCapture(event.pointerId);
    render();
  }

  function moveDrag(event) {
    if (activePoint === null) return;
    userPoints[activePoint] = svgPoint(event);
    render();
  }

  function stopDrag(event) {
    if (svg.hasPointerCapture(event.pointerId)) {
      svg.releasePointerCapture(event.pointerId);
    }
    activePoint = null;
    render();
  }

  function jitteredPreset(base) {
    return base.map((point) => ({
      x: clamp(point.x + randomBetween(-55, 55), bounds.minX + 20, bounds.maxX - 20),
      y: clamp(point.y + randomBetween(-55, 55), bounds.minY + 20, bounds.maxY - 20)
    }));
  }

  function randomBetween(min, max) {
    return min + Math.random() * (max - min);
  }

  function newCurve() {
    presetIndex = (presetIndex + 1) % presets.length;
    targetPoints = jitteredPreset(presets[presetIndex]);
    userPoints = [
      { x: 120, y: 150 },
      { x: 250, y: 440 },
      { x: 850, y: 430 },
      { x: 770, y: 45 }
    ];
    activePoint = null;
    render();
  }

  svg.addEventListener("pointerdown", startDrag);
  svg.addEventListener("pointermove", moveDrag);
  svg.addEventListener("pointerup", stopDrag);
  svg.addEventListener("pointercancel", stopDrag);
  newCurveButton.addEventListener("click", newCurve);
  showGuides.addEventListener("change", render);

  render();
}());

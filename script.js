const foodOptions = [
  { name: "Sushi", emoji: "🍣" },
  { name: "Pasta", emoji: "🍝" },
  { name: "Pizza", emoji: "🍕" },
  { name: "Biryani", emoji: "🍲" },
  { name: "Kebabs", emoji: "🥙" },
  { name: "Tacos", emoji: "🌮" },
  { name: "Ramen", emoji: "🍜" },
  { name: "Burgers", emoji: "🍔" },
  { name: "Desserts", emoji: "🍰" }
];

const timeOptions = [
  { label: "Evening", time: "7:00 PM" },
  { label: "Night", time: "8:30 PM" },
  { label: "Late Night", time: "10:00 PM" }
];

const minDate = new Date(2026, 5, 1);
const maxDate = new Date(2030, 11, 31);

let currentStep = 1;
let selectedFoods = [];
let selectedDate = null;
let selectedTime = null;
let currentMonth = new Date(2026, 5, 1);

const screens = {
  1: document.getElementById("step1"),
  2: document.getElementById("step2"),
  3: document.getElementById("step3"),
  4: document.getElementById("step4"),
  5: document.getElementById("step5")
};

const stepCount = document.getElementById("stepCount");
const noModal = document.getElementById("noModal");

function showStep(step) {
  currentStep = step;
  Object.values(screens).forEach(s => s.classList.remove("active"));
  screens[step].classList.add("active");
  stepCount.textContent = `Step ${step} of 5`;

  if (step === 3) renderCalendar();
  if (step === 4) renderTimes();
  if (step === 5) renderFinal();
}

function formatDate(date) {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}

function sameDay(a, b) {
  return a && b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();
}

function addMonths(date, delta) {
  return new Date(date.getFullYear(), date.getMonth() + delta, 1);
}

function monthStartClamp(date) {
  const minMonth = new Date(minDate.getFullYear(), minDate.getMonth(), 1);
  const maxMonth = new Date(maxDate.getFullYear(), maxDate.getMonth(), 1);
  if (date < minMonth) return minMonth;
  if (date > maxMonth) return maxMonth;
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

document.getElementById("yesBtn").addEventListener("click", () => showStep(2));
document.getElementById("noBtn").addEventListener("click", () => noModal.classList.add("active"));
document.getElementById("closeModal").addEventListener("click", () => noModal.classList.remove("active"));
document.getElementById("modalOk").addEventListener("click", () => {
  noModal.classList.remove("active");
  showStep(1);
});

const foodGrid = document.getElementById("foodGrid");
const foodSummary = document.getElementById("foodSummary");

function renderFoodCards() {
  foodGrid.innerHTML = "";
  foodOptions.forEach(food => {
    const card = document.createElement("button");
    card.className = "food-card" + (selectedFoods.includes(food.name) ? " selected" : "");
    card.innerHTML = `
      <div class="selected-badge">✓</div>
      <div class="food-emoji">${food.emoji}</div>
      <div class="food-name">${food.name}</div>
    `;

    card.addEventListener("click", () => {
      if (selectedFoods.includes(food.name)) {
        selectedFoods = selectedFoods.filter(f => f !== food.name);
      } else {
        selectedFoods.push(food.name);
      }
      renderFoodCards();
      updateFoodSummary();
    });

    foodGrid.appendChild(card);
  });
}

function updateFoodSummary() {
  foodSummary.textContent = selectedFoods.length ? selectedFoods.join(" + ") : "Nothing selected yet";
}

document.getElementById("foodBack").addEventListener("click", () => showStep(1));
document.getElementById("foodNext").addEventListener("click", () => showStep(3));

const monthLabel = document.getElementById("monthLabel");
const daysGrid = document.getElementById("daysGrid");

function renderCalendar() {
  currentMonth = monthStartClamp(currentMonth);
  monthLabel.textContent = currentMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  document.getElementById("prevMonth").disabled = currentMonth <= new Date(minDate.getFullYear(), minDate.getMonth(), 1);
  document.getElementById("nextMonth").disabled = currentMonth >= new Date(maxDate.getFullYear(), maxDate.getMonth(), 1);

  const first = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
  const startDay = first.getDay();
  const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();

  daysGrid.innerHTML = "";

  for (let i = 0; i < startDay; i++) {
    const empty = document.createElement("button");
    empty.className = "day empty";
    empty.disabled = true;
    daysGrid.appendChild(empty);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const dayDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), d);
    const btn = document.createElement("button");
    btn.className = "day";

    if (dayDate < minDate || dayDate > maxDate) {
      btn.classList.add("disabled");
      btn.disabled = true;
    }

    if (selectedDate && sameDay(dayDate, selectedDate)) {
      btn.classList.add("selected");
    }

    btn.textContent = d;
    btn.addEventListener("click", () => {
      selectedDate = dayDate;
      renderCalendar();
      document.getElementById("dateSummary").textContent = formatDate(selectedDate);
    });

    daysGrid.appendChild(btn);
  }

  document.getElementById("dateSummary").textContent = selectedDate ? formatDate(selectedDate) : "No date selected yet";
}

document.getElementById("prevMonth").addEventListener("click", () => {
  const prev = addMonths(currentMonth, -1);
  const minMonth = new Date(minDate.getFullYear(), minDate.getMonth(), 1);
  if (prev >= minMonth) {
    currentMonth = prev;
    renderCalendar();
  }
});

document.getElementById("nextMonth").addEventListener("click", () => {
  const next = addMonths(currentMonth, 1);
  const maxMonth = new Date(maxDate.getFullYear(), maxDate.getMonth(), 1);
  if (next <= maxMonth) {
    currentMonth = next;
    renderCalendar();
  }
});

document.getElementById("dateBack").addEventListener("click", () => showStep(2));
document.getElementById("dateNext").addEventListener("click", () => {
  if (selectedDate) showStep(4);
});

const timeList = document.getElementById("timeList");
const timeNote = document.getElementById("timeNote");

function renderTimes() {
  timeList.innerHTML = "";
  timeOptions.forEach(option => {
    const btn = document.createElement("button");
    btn.className = "time-btn" + (selectedTime && selectedTime.time === option.time ? " selected" : "");
    btn.innerHTML = `<span>${option.label}</span><span>${option.time}</span>`;
    btn.addEventListener("click", () => {
      selectedTime = option;
      renderTimes();
      timeNote.textContent = `Time is ${selectedTime.time}.`;
    });
    timeList.appendChild(btn);
  });
  timeNote.textContent = selectedTime ? `Time is ${selectedTime.time}.` : "Time is not selected yet";
}

document.getElementById("timeBack").addEventListener("click", () => showStep(3));
document.getElementById("timeNext").addEventListener("click", () => {
  if (selectedTime) showStep(5);
});

function renderFinal() {
  document.getElementById("finalFood").textContent = selectedFoods.length ? selectedFoods.join(", ") : "Not selected";
  document.getElementById("finalDate").textContent = selectedDate ? formatDate(selectedDate) : "Not selected";
  document.getElementById("finalTime").textContent = selectedTime ? `${selectedTime.label} • ${selectedTime.time}` : "Not selected";
}

document.getElementById("finalBack").addEventListener("click", () => showStep(4));
document.getElementById("addCalendar").addEventListener("click", () => {
  alert("Ready to add to calendar!");
});

renderFoodCards();
updateFoodSummary();
renderCalendar();
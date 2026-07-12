// ════════════════════════════════════════════════════════════════
// CONFIGURATION — CHANGE THESE VALUES FOR YOUR BUSINESS
// ════════════════════════════════════════════════════════════════

const config = {
    businessName: "Sharma Clinic",
    tagline: "Doctor's Clinic",
    brandColor: "#009688",
    bookingType: "TIME", // "TIME" or "DATES"
    
    services: [
        { id: 1, name: "General Consultation", duration: "30 min", price: "₹500" },
        { id: 2, name: "Follow-up Checkup", duration: "20 min", price: "₹300" },
        { id: 3, name: "Health Screening", duration: "45 min", price: "₹1000" }
    ],
    
    timeSlots: [
        "10:00 AM",
        "11:00 AM",
        "11:30 AM",
        "2:00 PM",
        "3:00 PM",
        "4:00 PM",
        "5:00 PM",
        "5:30 PM"
    ]
};

// ════════════════════════════════════════════════════════════════
// STATE MANAGEMENT
// ════════════════════════════════════════════════════════════════

let currentStep = 1;
const booking = {
    service: null,
    slot: null,
    date: null,
    name: null,
    phone: null
};

// ════════════════════════════════════════════════════════════════
// INITIALIZATION
// ════════════════════════════════════════════════════════════════

document.addEventListener("DOMContentLoaded", () => {
    applyBrandColor();
    renderBusinessInfo();
    renderServices();
    setupEventListeners();
    updateUI();
});

function applyBrandColor() {
    document.documentElement.style.setProperty("--brand-color", config.brandColor);
    
    // Calculate darker shade
    const hex = config.brandColor.replace("#", "");
    const r = Math.max(0, parseInt(hex.substr(0, 2), 16) - 30);
    const g = Math.max(0, parseInt(hex.substr(2, 2), 16) - 30);
    const b = Math.max(0, parseInt(hex.substr(4, 2), 16) - 30);
    const darkColor = `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
    
    document.documentElement.style.setProperty("--brand-dark", darkColor);
}

function renderBusinessInfo() {
    document.getElementById("businessName").textContent = config.businessName;
    document.getElementById("tagline").textContent = config.tagline;
}

function renderServices() {
    const grid = document.getElementById("serviceGrid");
    grid.innerHTML = config.services.map(service => `
        <div class="service-card" data-service-id="${service.id}">
            <div class="service-name">${service.name}</div>
            <div class="service-details">
                <span class="service-duration">${service.duration}</span>
                <span class="service-price">${service.price}</span>
            </div>
        </div>
    `).join("");

    grid.querySelectorAll(".service-card").forEach(card => {
        card.addEventListener("click", () => selectService(card));
    });
}

function renderSlots() {
    const grid = document.getElementById("slotsGrid");
    grid.innerHTML = config.timeSlots.map(slot => `
        <button class="slot-button" data-slot="${slot}">
            ${slot}
        </button>
    `).join("");

    grid.querySelectorAll(".slot-button").forEach(btn => {
        btn.addEventListener("click", () => selectSlot(btn));
    });
}

// ════════════════════════════════════════════════════════════════
// EVENT HANDLERS
// ════════════════════════════════════════════════════════════════

function setupEventListeners() {
    document.getElementById("nextBtn").addEventListener("click", handleNext);
    document.getElementById("backBtn").addEventListener("click", handleBack);
    document.getElementById("datePicker").addEventListener("change", (e) => {
        booking.date = e.target.value;
        updateUI();
    });
}

function selectService(card) {
    document.querySelectorAll(".service-card").forEach(c => c.classList.remove("selected"));
    card.classList.add("selected");
    
    const serviceId = parseInt(card.dataset.serviceId);
    booking.service = config.services.find(s => s.id === serviceId);
    updateUI();
}

function selectSlot(btn) {
    document.querySelectorAll(".slot-button").forEach(b => b.classList.remove("selected"));
    btn.classList.add("selected");
    booking.slot = btn.dataset.slot;
    updateUI();
}

function handleNext() {
    // Validate current step
    if (currentStep === 1 && !booking.service) {
        alert("Please select a service");
        return;
    }
    if (currentStep === 2 && (!booking.date || !booking.slot)) {
        alert("Please select both date and time");
        return;
    }
    if (currentStep === 3) {
        const name = document.getElementById("customerName").value.trim();
        const phone = document.getElementById("customerPhone").value.trim();
        
        if (!name || !phone) {
            alert("Please fill in all details");
            return;
        }
        
        booking.name = name;
        booking.phone = phone;
    }

    if (currentStep < 4) {
        currentStep++;
        updateUI();
        if (currentStep === 4) {
            showConfirmation();
        }
    }
}

function handleBack() {
    if (currentStep > 1) {
        currentStep--;
        updateUI();
    }
}

// ════════════════════════════════════════════════════════════════
// UI UPDATE LOGIC
// ════════════════════════════════════════════════════════════════

function updateUI() {
    // Hide all steps
    document.querySelectorAll(".step").forEach(step => step.classList.add("hidden"));
    document.getElementById(`step${currentStep}`).classList.remove("hidden");

    // Update progress bar
    document.querySelectorAll(".progress-step").forEach(step => {
        const stepNum = parseInt(step.dataset.step);
        step.classList.remove("active", "completed");
        
        if (stepNum < currentStep) {
            step.classList.add("completed");
        } else if (stepNum === currentStep) {
            step.classList.add("active");
        }
    });

    // Update buttons
    const backBtn = document.getElementById("backBtn");
    const nextBtn = document.getElementById("nextBtn");
    
    backBtn.classList.toggle("hidden", currentStep === 1);
    nextBtn.textContent = currentStep === 3 ? "Confirm Booking" : "Next";

    // Show date picker only on step 2
    if (currentStep === 2) {
        document.getElementById("datePickerContainer").classList.remove("hidden");
        renderSlots();
    }
}

function showConfirmation() {
    const summaryHTML = `
        <div class="summary-item">
            <span class="summary-label">Service</span>
            <span class="summary-value">${booking.service.name}</span>
        </div>
        <div class="summary-item">
            <span class="summary-label">Duration</span>
            <span class="summary-value">${booking.service.duration}</span>
        </div>
        <div class="summary-item">
            <span class="summary-label">Price</span>
            <span class="summary-value">${booking.service.price}</span>
        </div>
        <div class="summary-item">
            <span class="summary-label">Date</span>
            <span class="summary-value">${new Date(booking.date).toLocaleDateString("en-IN")}</span>
        </div>
        <div class="summary-item">
            <span class="summary-label">Time</span>
            <span class="summary-value">${booking.slot}</span>
        </div>
        <div class="summary-item">
            <span class="summary-label">Name</span>
            <span class="summary-value">${booking.name}</span>
        </div>
        <div class="summary-item">
            <span class="summary-label">Phone</span>
            <span class="summary-value">${booking.phone}</span>
        </div>
    `;
    
    document.getElementById("bookingSummary").innerHTML = summaryHTML;
    
    // Replace next button with restart button
    const nextBtn = document.getElementById("nextBtn");
    nextBtn.textContent = "Book Another";
    nextBtn.onclick = restartBooking;
    
    // Hide back button
    document.getElementById("backBtn").classList.add("hidden");
}

function restartBooking() {
    currentStep = 1;
    booking.service = null;
    booking.slot = null;
    booking.date = null;
    booking.name = null;
    booking.phone = null;
    
    document.getElementById("customerName").value = "";
    document.getElementById("customerPhone").value = "";
    document.getElementById("datePicker").value = "";
    
    document.getElementById("nextBtn").textContent = "Next";
    document.getElementById("nextBtn").onclick = handleNext;
    
    updateUI();
}
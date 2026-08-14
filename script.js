/* ==========================================================================
   EVENTSPHERE - CLOUD-BASED EVENT MANAGEMENT SYSTEM
   Vanilla JavaScript Application Logic
   ========================================================================== */

// --------------------------------------------------------------------------
// 1. SAMPLE EVENT DATABASE & LOCALSTORAGE INITIALIZATION
// --------------------------------------------------------------------------
const DEFAULT_EVENTS = [
    {
        id: 1,
        title: "Tech Innovation Summit 2026",
        category: "Tech",
        date: "2026-09-15",
        time: "09:00 AM - 05:00 PM EST",
        location: "Silicon Cloud Hub & Online Hybrid",
        price: "$149",
        numericPrice: 149,
        totalSeats: 250,
        availableSeats: 45,
        organizer: "CloudTech Global Alliance",
        image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80",
        description: "Join international tech pioneers, enterprise architects, and software leaders to explore quantum computing, next-gen cloud native architectures, and micro-services scaling."
    },
    {
        id: 2,
        title: "AI & Machine Learning Workshop",
        category: "AI & ML",
        date: "2026-09-22",
        time: "10:00 AM - 04:00 PM EST",
        location: "Neural Innovation Lab, Tech Campus",
        price: "$99",
        numericPrice: 99,
        totalSeats: 100,
        availableSeats: 12,
        organizer: "AI Nexus Research Labs",
        image: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=800&q=80",
        description: "A hands-on intensive workshop building Large Language Models (LLMs), fine-tuning neural networks, and deploying serverless inference endpoints on global cloud providers."
    },
    {
        id: 3,
        title: "Startup & Entrepreneurship Meet",
        category: "Business",
        date: "2026-10-05",
        time: "02:00 PM - 08:00 PM EST",
        location: "Grand Horizon Convention Center",
        price: "$49",
        numericPrice: 49,
        totalSeats: 150,
        availableSeats: 60,
        organizer: "Venture Founders Network",
        image: "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=800&q=80",
        description: "Connect with venture capitalists, cloud incubators, and startup founders. Pitching competitions, growth hack strategies, and cloud infrastructure grant announcements."
    },
    {
        id: 4,
        title: "Web Development Conference 2026",
        category: "Web Dev",
        date: "2026-10-18",
        time: "09:30 AM - 06:00 PM EST",
        location: "DevStack Auditorium & Stream",
        price: "Free",
        numericPrice: 0,
        totalSeats: 300,
        availableSeats: 110,
        organizer: "Global Dev Guild",
        image: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80",
        description: "The ultimate conference for frontend and backend engineers. Featuring sessions on WebAssembly, edge computing, modern reactive frameworks, and CSS architecture."
    },
    {
        id: 5,
        title: "Cloud Computing & DevOps Bootcamp",
        category: "Cloud",
        date: "2026-11-02",
        time: "08:30 AM - 04:30 PM EST",
        location: "AWS & Azure Excellence Center",
        price: "$199",
        numericPrice: 199,
        totalSeats: 80,
        availableSeats: 8,
        organizer: "Cloud Native Academy",
        image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80",
        description: "Master Kubernetes orchestration, CI/CD pipelines, Terraform infrastructure-as-code, and high-availability database replication across multi-region cloud networks."
    },
    {
        id: 6,
        title: "Inter-College Cultural Fest 2026",
        category: "Culture",
        date: "2026-11-20",
        time: "10:00 AM - 10:00 PM EST",
        location: "Open Air University Amphitheater",
        price: "$25",
        numericPrice: 25,
        totalSeats: 500,
        availableSeats: 220,
        organizer: "Campus Student Council",
        image: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80",
        description: "An exhilarating celebration of music, dance, digital arts, and live performances hosted across 4 stages. Food trucks, battle of the bands, and light show."
    }
];

// App State
let eventsData = [];
let userRegistrations = [];

// Initialize data from LocalStorage or Fallback Defaults
function initStorage() {
    const savedSeats = localStorage.getItem("eventsphere_seats");
    const savedRegs = localStorage.getItem("eventsphere_registrations");

    if (savedRegs) {
        userRegistrations = JSON.parse(savedRegs);
    }

    if (savedSeats) {
        const seatsMap = JSON.parse(savedSeats);
        eventsData = DEFAULT_EVENTS.map(evt => ({
            ...evt,
            availableSeats: seatsMap[evt.id] !== undefined ? seatsMap[evt.id] : evt.availableSeats
        }));
    } else {
        eventsData = [...DEFAULT_EVENTS];
        saveSeatsToStorage();
    }
}

function saveSeatsToStorage() {
    const seatsMap = {};
    eventsData.forEach(evt => {
        seatsMap[evt.id] = evt.availableSeats;
    });
    localStorage.setItem("eventsphere_seats", JSON.stringify(seatsMap));
}

function saveRegistrationsToStorage() {
    localStorage.setItem("eventsphere_registrations", JSON.stringify(userRegistrations));
}

// --------------------------------------------------------------------------
// 2. DOM ELEMENTS SELECTION
// --------------------------------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
    initStorage();

    // DOM Elements
    const eventsGrid = document.getElementById("eventsGrid");
    const searchInput = document.getElementById("searchInput");
    const categoryFilter = document.getElementById("categoryFilter");
    const dateFilter = document.getElementById("dateFilter");
    const resetFiltersBtn = document.getElementById("resetFiltersBtn");
    const resultsCount = document.getElementById("resultsCount");
    const activeFilterTags = document.getElementById("activeFilterTags");
    const noEventsState = document.getElementById("noEventsState");
    const clearSearchBtn = document.getElementById("clearSearchBtn");

    // Nav & Mobile Toggle
    const mobileToggle = document.getElementById("mobileToggle");
    const navMenu = document.getElementById("navMenu");
    const navLinks = document.querySelectorAll(".nav-link");

    // Modals
    const eventDetailsModal = document.getElementById("eventDetailsModal");
    const closeDetailsModal = document.getElementById("closeDetailsModal");
    const eventDetailsContent = document.getElementById("eventDetailsContent");

    const registrationModal = document.getElementById("registrationModal");
    const closeRegistrationModal = document.getElementById("closeRegistrationModal");
    const registrationForm = document.getElementById("registrationForm");
    const regEventSelect = document.getElementById("regEventSelect");
    const regTicketsSelect = document.getElementById("regTickets");
    const regTotalPrice = document.getElementById("regTotalPrice");
    const regEventSummary = document.getElementById("regEventSummary");

    const successModal = document.getElementById("successModal");
    const closeSuccessBtn = document.getElementById("closeSuccessBtn");
    const printTicketBtn = document.getElementById("printTicketBtn");
    const ticketStubDetails = document.getElementById("ticketStubDetails");

    const contactForm = document.getElementById("contactForm");

    // Buttons
    const createEventHeroBtn = document.getElementById("createEventHeroBtn");
    const loginNavBtn = document.getElementById("loginNavBtn");
    const registerNavBtn = document.getElementById("registerNavBtn");

    // --------------------------------------------------------------------------
    // 3. RENDER EVENTS GRID
    // --------------------------------------------------------------------------
    function renderEvents(filteredEvents) {
        eventsGrid.innerHTML = "";

        if (filteredEvents.length === 0) {
            noEventsState.classList.remove("hidden");
            eventsGrid.style.display = "none";
            resultsCount.textContent = "Showing 0 events";
            return;
        }

        noEventsState.classList.add("hidden");
        eventsGrid.style.display = "grid";
        resultsCount.textContent = `Showing ${filteredEvents.length} event${filteredEvents.length > 1 ? 's' : ''}`;

        filteredEvents.forEach(evt => {
            const card = document.createElement("div");
            card.className = "event-card glass-card";

            const seatClass = evt.availableSeats === 0 ? "soldout" : (evt.availableSeats <= 15 ? "low" : "");
            const seatText = evt.availableSeats === 0 ? "SOLD OUT" : `${evt.availableSeats} Seats Left`;

            card.innerHTML = `
                <div class="event-image-wrap">
                    <img src="${evt.image}" alt="${evt.title}" loading="lazy">
                    <span class="category-tag">${evt.category}</span>
                    <span class="price-tag">${evt.price}</span>
                </div>
                <div class="event-content">
                    <h3 class="event-title">${evt.title}</h3>
                    <div class="event-meta">
                        <div class="meta-item"><i class="fa-solid fa-calendar-days"></i> ${formatDate(evt.date)}</div>
                        <div class="meta-item"><i class="fa-solid fa-clock"></i> ${evt.time}</div>
                        <div class="meta-item"><i class="fa-solid fa-location-dot"></i> ${evt.location}</div>
                    </div>
                    <div class="event-seats-bar">
                        <div class="seats-meta">
                            <span>Availability</span>
                            <span class="seats-count ${seatClass}">${seatText}</span>
                        </div>
                        <div class="metric-bar">
                            <div class="bar-fill" style="width: ${(evt.availableSeats / evt.totalSeats) * 100}%;"></div>
                        </div>
                    </div>
                    <div class="event-card-actions">
                        <button class="btn btn-secondary view-details-btn" data-id="${evt.id}">
                            <i class="fa-solid fa-eye"></i> Details
                        </button>
                        <button class="btn btn-primary register-btn" data-id="${evt.id}" ${evt.availableSeats === 0 ? 'disabled' : ''}>
                            <i class="fa-solid fa-ticket"></i> ${evt.availableSeats === 0 ? 'Sold Out' : 'Register'}
                        </button>
                    </div>
                </div>
            `;

            eventsGrid.appendChild(card);
        });

        // Attach Card Button Events
        document.querySelectorAll(".view-details-btn").forEach(btn => {
            btn.addEventListener("click", (e) => {
                const id = parseInt(e.currentTarget.getAttribute("data-id"));
                openDetailsModal(id);
            });
        });

        document.querySelectorAll(".register-btn").forEach(btn => {
            btn.addEventListener("click", (e) => {
                const id = parseInt(e.currentTarget.getAttribute("data-id"));
                openRegistrationModal(id);
            });
        });
    }

    function formatDate(dateStr) {
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(dateStr).toLocaleDateString('en-US', options);
    }

    // Populate Select Options in Registration Form
    function populateRegistrationSelect() {
        regEventSelect.innerHTML = "";
        eventsData.forEach(evt => {
            const opt = document.createElement("option");
            opt.value = evt.id;
            opt.textContent = `${evt.title} (${evt.price})`;
            if (evt.availableSeats === 0) {
                opt.disabled = true;
                opt.textContent += " - SOLD OUT";
            }
            regEventSelect.appendChild(opt);
        });
    }

    // --------------------------------------------------------------------------
    // 4. FILTER & SEARCH LOGIC
    // --------------------------------------------------------------------------
    function filterEvents() {
        const query = searchInput.value.toLowerCase().trim();
        const selectedCat = categoryFilter.value;
        const selectedDate = dateFilter.value;

        const filtered = eventsData.filter(evt => {
            const matchesQuery = evt.title.toLowerCase().includes(query) ||
                                 evt.location.toLowerCase().includes(query) ||
                                 evt.description.toLowerCase().includes(query) ||
                                 evt.organizer.toLowerCase().includes(query);
            
            const matchesCat = selectedCat === "all" || evt.category === selectedCat;
            const matchesDate = !selectedDate || evt.date === selectedDate;

            return matchesQuery && matchesCat && matchesDate;
        });

        updateFilterTags(query, selectedCat, selectedDate);
        renderEvents(filtered);
    }

    function updateFilterTags(query, cat, date) {
        activeFilterTags.innerHTML = "";
        
        if (query) {
            activeFilterTags.appendChild(createTag(`Search: "${query}"`, () => {
                searchInput.value = "";
                filterEvents();
            }));
        }

        if (cat !== "all") {
            activeFilterTags.appendChild(createTag(`Category: ${cat}`, () => {
                categoryFilter.value = "all";
                filterEvents();
            }));
        }

        if (date) {
            activeFilterTags.appendChild(createTag(`Date: ${date}`, () => {
                dateFilter.value = "";
                filterEvents();
            }));
        }
    }

    function createTag(text, onRemove) {
        const span = document.createElement("span");
        span.className = "filter-tag";
        span.innerHTML = `${text} <i class="fa-solid fa-xmark"></i>`;
        span.querySelector("i").addEventListener("click", onRemove);
        return span;
    }

    // Event Listeners for Filters
    searchInput.addEventListener("input", filterEvents);
    categoryFilter.addEventListener("change", filterEvents);
    dateFilter.addEventListener("change", filterEvents);

    resetFiltersBtn.addEventListener("click", () => {
        searchInput.value = "";
        categoryFilter.value = "all";
        dateFilter.value = "";
        filterEvents();
        showToast("Filters reset successfully", "info");
    });

    clearSearchBtn.addEventListener("click", () => {
        searchInput.value = "";
        categoryFilter.value = "all";
        dateFilter.value = "";
        filterEvents();
    });

    // Footer category link clicks
    document.querySelectorAll("[data-category]").forEach(link => {
        link.addEventListener("click", (e) => {
            e.preventDefault();
            const cat = e.currentTarget.getAttribute("data-category");
            categoryFilter.value = cat;
            filterEvents();
            document.getElementById("events").scrollIntoView({ behavior: 'smooth' });
        });
    });

    // --------------------------------------------------------------------------
    // 5. MODALS & POPUPS HANDLERS
    // --------------------------------------------------------------------------
    function openModal(modal) {
        modal.classList.add("active");
        document.body.style.overflow = "hidden";
    }

    function closeModal(modal) {
        modal.classList.remove("active");
        document.body.style.overflow = "auto";
    }

    // Open Event Details Modal
    function openDetailsModal(eventId) {
        const evt = eventsData.find(e => e.id === eventId);
        if (!evt) return;

        const seatStatus = evt.availableSeats === 0 ? 'text-accent' : (evt.availableSeats <= 15 ? 'highlight-text' : 'text-success');

        eventDetailsContent.innerHTML = `
            <img src="${evt.image}" alt="${evt.title}" class="detail-banner">
            <div class="detail-header-flex">
                <div>
                    <span class="category-tag" style="position:static; display:inline-block; margin-bottom:0.5rem;">${evt.category}</span>
                    <h2 class="section-title" style="font-size:1.8rem; margin-bottom:0.4rem;">${evt.title}</h2>
                    <p style="color:var(--text-secondary); font-size:0.9rem;"><i class="fa-solid fa-building-user text-primary"></i> Organized by ${evt.organizer}</p>
                </div>
                <div class="price-tag" style="position:static; font-size:1.2rem; padding:0.5rem 1.2rem;">${evt.price}</div>
            </div>

            <div class="detail-info-grid">
                <div><i class="fa-solid fa-calendar-days text-primary"></i> <strong>Date:</strong> ${formatDate(evt.date)}</div>
                <div><i class="fa-solid fa-clock text-primary"></i> <strong>Time:</strong> ${evt.time}</div>
                <div><i class="fa-solid fa-location-dot text-primary"></i> <strong>Location:</strong> ${evt.location}</div>
                <div><i class="fa-solid fa-chair text-primary"></i> <strong>Seats Left:</strong> <span class="${seatStatus} font-weight-bold">${evt.availableSeats} / ${evt.totalSeats}</span></div>
            </div>

            <div style="margin-bottom:1.5rem;">
                <h4 style="font-family:var(--font-heading); margin-bottom:0.5rem;">About This Event</h4>
                <p style="color:var(--text-secondary); line-height:1.7; font-size:0.95rem;">${evt.description}</p>
            </div>

            <div style="background:rgba(6,182,212,0.1); border:1px solid rgba(6,182,212,0.3); padding:0.8rem 1rem; border-radius:var(--radius-md); font-size:0.82rem; color:var(--accent-cyan); margin-bottom:1.5rem; display:flex; align-items:center; gap:0.6rem;">
                <i class="fa-solid fa-cloud-check" style="font-size:1.1rem;"></i> Live Cloud Database Connected: Ticket seats update instantly upon booking.
            </div>

            <button class="btn btn-primary btn-block btn-lg" id="detailsModalRegisterBtn" ${evt.availableSeats === 0 ? 'disabled' : ''}>
                <i class="fa-solid fa-ticket"></i> ${evt.availableSeats === 0 ? 'Sold Out' : 'Register Now'}
            </button>
        `;

        openModal(eventDetailsModal);

        document.getElementById("detailsModalRegisterBtn").addEventListener("click", () => {
            closeModal(eventDetailsModal);
            openRegistrationModal(evt.id);
        });
    }

    // Open Registration Modal
    function openRegistrationModal(eventId) {
        populateRegistrationSelect();
        if (eventId) {
            regEventSelect.value = eventId;
        }

        updateRegistrationSummary();
        openModal(registrationModal);
    }

    function updateRegistrationSummary() {
        const selectedId = parseInt(regEventSelect.value);
        const evt = eventsData.find(e => e.id === selectedId);
        const qty = parseInt(regTicketsSelect.value);

        if (!evt) return;

        regEventSummary.innerHTML = `
            <div>
                <strong style="font-family:var(--font-heading); color:var(--text-primary);">${evt.title}</strong>
                <div style="font-size:0.8rem; color:var(--text-secondary);"><i class="fa-solid fa-location-dot"></i> ${evt.location}</div>
            </div>
            <div style="text-align:right;">
                <span class="badge" style="margin:0;">${evt.price}</span>
            </div>
        `;

        const totalCost = evt.numericPrice * qty;
        regTotalPrice.textContent = evt.numericPrice === 0 ? "FREE" : `$${totalCost.toFixed(2)}`;
    }

    regEventSelect.addEventListener("change", updateRegistrationSummary);
    regTicketsSelect.addEventListener("change", updateRegistrationSummary);

    // Modal Close Triggers
    closeDetailsModal.addEventListener("click", () => closeModal(eventDetailsModal));
    closeRegistrationModal.addEventListener("click", () => closeModal(registrationModal));
    closeSuccessBtn.addEventListener("click", () => closeModal(successModal));

    // Close on backdrop click
    [eventDetailsModal, registrationModal, successModal].forEach(modal => {
        modal.addEventListener("click", (e) => {
            if (e.target === modal) {
                closeModal(modal);
            }
        });
    });

    // Close on ESC key
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            closeModal(eventDetailsModal);
            closeModal(registrationModal);
            closeModal(successModal);
        }
    });

    // --------------------------------------------------------------------------
    // 6. FORM SUBMISSION & LOCALSTORAGE TICKET REGISTRATION
    // --------------------------------------------------------------------------
    registrationForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const name = document.getElementById("regName").value.trim();
        const email = document.getElementById("regEmail").value.trim();
        const phone = document.getElementById("regPhone").value.trim();
        const eventId = parseInt(regEventSelect.value);
        const ticketsCount = parseInt(regTicketsSelect.value);

        const targetEvent = eventsData.find(evt => evt.id === eventId);

        if (!targetEvent) {
            showToast("Invalid event selected.", "error");
            return;
        }

        // Validation 1: Check seat availability
        if (targetEvent.availableSeats < ticketsCount) {
            showToast(`Only ${targetEvent.availableSeats} seat(s) remaining for this event!`, "error");
            return;
        }

        // Validation 2: Check duplicate registration (same email + same event)
        const isDuplicate = userRegistrations.some(reg => reg.email.toLowerCase() === email.toLowerCase() && reg.eventId === eventId);
        if (isDuplicate) {
            showToast("You have already registered for this event with this email!", "error");
            return;
        }

        // Process Ticket Issuance
        targetEvent.availableSeats -= ticketsCount;
        saveSeatsToStorage();

        const ticketCode = `ES-${Math.floor(100000 + Math.random() * 900000)}`;
        const registrationRecord = {
            ticketCode,
            eventId,
            eventTitle: targetEvent.title,
            eventDate: targetEvent.date,
            eventLocation: targetEvent.location,
            name,
            email,
            phone,
            ticketsCount,
            totalPaid: targetEvent.numericPrice * ticketsCount,
            timestamp: new Date().toISOString()
        };

        userRegistrations.push(registrationRecord);
        saveRegistrationsToStorage();

        // Render Confirmation Ticket Stub
        ticketStubDetails.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.8rem;">
                <span style="font-size:0.75rem; color:var(--text-muted);">TICKET CODE</span>
                <span class="ticket-code">${ticketCode}</span>
            </div>
            <div style="margin-bottom:0.4rem;"><strong>Attendee:</strong> ${name} (${email})</div>
            <div style="margin-bottom:0.4rem;"><strong>Event:</strong> ${targetEvent.title}</div>
            <div style="margin-bottom:0.4rem;"><strong>Date & Time:</strong> ${formatDate(targetEvent.date)} | ${targetEvent.time}</div>
            <div style="margin-bottom:0.4rem;"><strong>Tickets Reserved:</strong> ${ticketsCount} Seat(s)</div>
            <div><strong>Location:</strong> ${targetEvent.location}</div>
        `;

        closeModal(registrationModal);
        openModal(successModal);
        registrationForm.reset();

        // Re-render Event Cards to show updated seat numbers
        filterEvents();
        showToast("Registration saved & synced to cloud!", "success");
    });

    // Print Ticket Stub
    printTicketBtn.addEventListener("click", () => {
        window.print();
    });

    // Contact Form Handler
    contactForm.addEventListener("submit", (e) => {
        e.preventDefault();
        showToast("Thank you! Your message has been sent to our cloud support team.", "success");
        contactForm.reset();
    });

    // Navigation Action Buttons
    createEventHeroBtn.addEventListener("click", () => {
        showToast("Event Creation Module is available for verified organizers. Please login.", "info");
    });

    loginNavBtn.addEventListener("click", () => {
        showToast("Cloud Auth Portal: Enter credentials to login.", "info");
    });

    registerNavBtn.addEventListener("click", () => {
        openRegistrationModal();
    });

    // --------------------------------------------------------------------------
    // 7. TOAST NOTIFICATION SYSTEM
    // --------------------------------------------------------------------------
    function showToast(message, type = "info") {
        const toastContainer = document.getElementById("toastContainer");
        const toast = document.createElement("div");
        toast.className = `toast toast-${type}`;

        let icon = "fa-circle-info";
        if (type === "success") icon = "fa-circle-check";
        if (type === "error") icon = "fa-circle-exclamation";

        toast.innerHTML = `
            <i class="fa-solid ${icon}"></i>
            <span>${message}</span>
        `;

        toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = "0";
            toast.style.transform = "translateX(100%)";
            toast.style.transition = "all 0.3s ease";
            setTimeout(() => toast.remove(), 300);
        }, 4000);
    }

    // --------------------------------------------------------------------------
    // 8. ANIMATED STATISTICS COUNTER (IntersectionObserver)
    // --------------------------------------------------------------------------
    const statNumbers = document.querySelectorAll(".stat-number");
    let animated = false;

    const observerOptions = {
        threshold: 0.5
    };

    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !animated) {
                animateCounters();
                animated = true;
            }
        });
    }, observerOptions);

    const statsSection = document.getElementById("stats");
    if (statsSection) {
        statsObserver.observe(statsSection);
    }

    function animateCounters() {
        statNumbers.forEach(counter => {
            const target = parseInt(counter.getAttribute("data-target"));
            const duration = 2000;
            const step = Math.ceil(target / (duration / 30));
            let current = 0;

            const timer = setInterval(() => {
                current += step;
                if (current >= target) {
                    counter.textContent = target.toLocaleString();
                    clearInterval(timer);
                } else {
                    counter.textContent = current.toLocaleString();
                }
            }, 30);
        });
    }

    // --------------------------------------------------------------------------
    // 9. MOBILE NAVBAR TOGGLE & NAVIGATION LINKS
    // --------------------------------------------------------------------------
    mobileToggle.addEventListener("click", () => {
        navMenu.classList.toggle("active");
        const icon = mobileToggle.querySelector("i");
        if (navMenu.classList.contains("active")) {
            icon.className = "fa-solid fa-xmark";
        } else {
            icon.className = "fa-solid fa-bars";
        }
    });

    navLinks.forEach(link => {
        link.addEventListener("click", () => {
            navMenu.classList.remove("active");
            mobileToggle.querySelector("i").className = "fa-solid fa-bars";

            navLinks.forEach(l => l.classList.remove("active"));
            link.classList.add("active");
        });
    });

    // INITIAL RENDER
    renderEvents(eventsData);
});

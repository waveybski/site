document.addEventListener('DOMContentLoaded', () => {
    console.log('[CHAT] DOMContentLoaded event fired.');

    // Check for dependencies
    console.log('[CHAT] Checking dependencies...');
    console.log('[CHAT] typeof io:', typeof io);
    console.log('[CHAT] typeof window.getSampleData:', typeof window.getSampleData);

    try {
        if (typeof window.getSampleData !== 'function') throw new Error('window.getSampleData function is not loaded.');

        let socket = null;
        if (typeof io === 'function') {
            socket = io();
            console.log('[CHAT] Socket.io initialized.');
        } else {
            console.warn('[CHAT] Socket.IO client (io) is not available. Chat will operate in offline/local mode.');
        }

        const data = window.getSampleData();
        console.log('[CHAT] Sample data loaded successfully.');
    const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));

    if (loggedInUser) {
        console.log('[CHAT] Initializing chat for', loggedInUser.username);
    } else {
        console.log('[CHAT] No logged-in user found. Chat will not initialize.');
        return;
    }

    // --- DOM Elements ---
    const chatWidget = document.getElementById('chat-widget');
    const chatWidgetButton = document.getElementById('chat-widget-button');
    const chatWindow = document.getElementById('chat-window');
    const closeChatButton = document.getElementById('close-chat-button');
    const contactList = document.getElementById('contact-list');
    const messageList = document.getElementById('message-list');
    const messageForm = document.getElementById('message-form');
    const messageInput = document.getElementById('message-input');
    const chatNotificationDot = document.getElementById('chat-notification-dot');

    // Check for DOM elements
    console.log('[CHAT] Checking DOM elements...');
    console.log({ chatWidget, chatWidgetButton, chatWindow, closeChatButton, contactList, messageList, messageForm, messageInput });

    let activeContactId = null;

    // --- Event Listeners ---
    if (chatWidgetButton) {
        chatWidgetButton.addEventListener('click', () => toggleChatWindow());
    }

    if (closeChatButton) {
        closeChatButton.addEventListener('click', () => toggleChatWindow(false));
    }

    if (contactList) {
        contactList.addEventListener('click', (e) => {
            const contactEl = e.target.closest('.contact');
            if (contactEl) {
                const contactId = parseInt(contactEl.dataset.contactId, 10);
                selectContact(contactId);
            }
        });
    }

    if (messageForm) {
        messageForm.addEventListener('submit', (e) => {
            e.preventDefault();
            sendMessage();
        });
    }

    // --- Functions ---

    /**
     * Toggles the chat window's visibility.
     * @param {boolean} [forceOpen] - If true, opens the window. If false, closes it. If undefined, toggles.
     */
    function toggleChatWindow(forceOpen) {
        if (!chatWindow) return;
        const isHidden = chatWindow.classList.contains('hidden');

        if (forceOpen === true || (forceOpen === undefined && isHidden)) {
            chatWindow.classList.remove('hidden');
            // Potentially load contacts and messages here in the future
        } else {
            chatWindow.classList.add('hidden');
        }
    }

    function init() {
        if (!chatWidget) return;
        populateContacts();
        console.log('Chat widget initialized.');
    }

    /**
     * Populates the contact list based on the logged-in user's role.
     */
    function populateContacts() {
        const users = data.users;
        let contacts = [];

        switch (loggedInUser.role) {
            case 'family':
                // Find the client assigned to this family member
                const familyClient = data.clients.find(c => c.id === loggedInUser.clientId);
                if (familyClient) {
                    // Find all schedules for this client to get assigned staff
                    const clientSchedules = data.schedules.filter(s => s.clientId === familyClient.id);
                    const assignedStaffIds = [...new Set(clientSchedules.map(s => s.staffId))];
                    
                    // Get all assigned staff (CNA, RN/LPN, Therapist)
                    const assignedStaff = users.filter(u => 
                        assignedStaffIds.includes(u.id) && 
                        (u.role === 'cna' || u.role === 'rn' || u.role === 'therapist')
                    );
                    contacts.push(...assignedStaff);
                    
                    // Get supervisors of assigned staff
                    const supervisorIds = [...new Set(assignedStaff.map(s => s.supervisorId).filter(id => id))];
                    const supervisors = users.filter(u => supervisorIds.includes(u.id));
                    contacts.push(...supervisors);
                }
                // Always add the owner for family members
                const owner = users.find(u => u.role === 'owner');
                if (owner) {
                    contacts.push(owner);
                }
                break;

            case 'cna':
            case 'rn':
            case 'therapist':
                // Find all clients assigned to this staff member via schedules
                const staffSchedules = data.schedules.filter(s => s.staffId === loggedInUser.id);
                const assignedClientIds = [...new Set(staffSchedules.map(s => s.clientId))];
                
                // Find family members for those clients
                const assignedFamily = users.filter(u => 
                    u.role === 'family' && assignedClientIds.includes(u.clientId)
                );
                contacts.push(...assignedFamily);
                
                // Add supervisor
                const supervisor = users.find(u => u.id === loggedInUser.supervisorId);
                if (supervisor) {
                    contacts.push(supervisor);
                }
                // Add owner
                const staffOwner = users.find(u => u.role === 'owner');
                if (staffOwner) {
                    contacts.push(staffOwner);
                }
                break;

            case 'supervisor':
                const supervisedStaff = users.filter(u => u.supervisorId === loggedInUser.id);
                contacts.push(...supervisedStaff);
                const supervisedClientIds = supervisedStaff.map(s => s.clientId);
                const supervisedFamilies = users.filter(u => u.role === 'family' && supervisedClientIds.includes(u.clientId));
                contacts.push(...supervisedFamilies);
                const supervisorOwner = users.find(u => u.role === 'owner');
                if (supervisorOwner) {
                    contacts.push(supervisorOwner);
                }
                break;

            case 'owner':
                contacts = users.filter(u => u.id !== loggedInUser.id); // All other users
                break;
        }

        // Remove duplicates and the user themselves
        const uniqueContacts = [...new Map(contacts.map(item => [item.id, item])).values()];
        const finalContacts = uniqueContacts.filter(c => c.id !== loggedInUser.id);

        contactList.innerHTML = finalContacts
            .map(contact => `
                <div class="contact" data-contact-id="${contact.id}">
                    <div class="contact-name">${contact.username}</div>
                    <div class="contact-role">${contact.role}</div>
                </div>
            `)
            .join('');
    }

    /**
     * Selects a contact, highlights it, and renders the conversation.
     * @param {number} contactId The ID of the contact to select.
     */
    function selectContact(contactId) {
        activeContactId = contactId;

        // Update active class on contacts
        document.querySelectorAll('.contact').forEach(el => {
            if (parseInt(el.dataset.contactId, 10) === contactId) {
                el.classList.add('active');
            } else {
                el.classList.remove('active');
            }
        });

        // Enable the form
        messageInput.disabled = false;
        messageForm.querySelector('button').disabled = false;
        messageInput.focus();

        renderMessages(contactId);
    }

    /**
     * Renders messages for the currently active conversation.
     */
    function renderMessages() {
        if (!activeContactId) {
            messageList.innerHTML = `<div class="message-placeholder">Select a contact to start chatting.</div>`;
            return;
        }

        const conversation = data.messages.filter(
            msg => (msg.senderId === loggedInUser.id && msg.receiverId === activeContactId) ||
                   (msg.senderId === activeContactId && msg.receiverId === loggedInUser.id)
        ).sort((a, b) => a.timestamp - b.timestamp); // Sort by time

        if (conversation.length === 0) {
            messageList.innerHTML = `<div class="message-placeholder">No messages yet. Say hello!</div>`;
            return;
        }

        messageList.innerHTML = conversation.map(msg => {
            const isSent = msg.senderId === loggedInUser.id;
            const sender = isSent ? loggedInUser : data.users.find(u => u.id === msg.senderId);
            return `
                <div class="message ${isSent ? 'sent' : 'received'}">
                    <div class="message-sender">${sender.username}</div>
                    <div class="message-content">${msg.content}</div>
                </div>
            `;
        }).join('');

        // Scroll to the bottom
        messageList.scrollTop = messageList.scrollHeight;
    }

    /**
     * Creates a new message object, saves it, and re-renders the conversation.
     */
    function sendMessage() {
        const content = messageInput.value.trim();
        if (content === '' || !activeContactId) {
            return;
        }

        const newMessage = {
            id: Date.now(), // Simple unique ID
            senderId: loggedInUser.id,
            receiverId: activeContactId,
            content: content,
            timestamp: Date.now(),
            read: false
        };

        // Update data and localStorage
        // data.messages.push(newMessage);
        // localStorage.setItem('legacyHomeCareData', JSON.stringify(data));
        if (socket && typeof socket.emit === 'function') {
            socket.emit('chat message', newMessage);
        } else {
            console.warn('[CHAT] socket.emit not available; message will be stored locally only.');
        }
        data.messages.push(newMessage); // Add to local data for instant UI update

        // Re-render and clear input
        renderMessages();
        messageInput.value = '';
        messageInput.focus();
    }

    if (socket && typeof socket.on === 'function') {
        socket.on('chat message', function(msg) {
            data.messages.push(msg);
            if (activeContactId === msg.senderId || activeContactId === msg.receiverId) {
                renderMessages();
            }
        });
    } else {
        console.info('[CHAT] No socket listener attached because Socket.IO is unavailable.');
    }

    init();
    } catch (error) {
        console.error('An error occurred in the chat script:', error);
    }
});

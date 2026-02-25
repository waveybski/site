/**
 * Shows a notification message.
 * @param {string} message The message to display.
 * @param {string} [type='info'] The type of notification (e.g., 'success', 'error').
 */
function showNotification(message, type = 'info') {
    const container = document.getElementById('notification-container');
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;

    container.appendChild(notification);

    // Trigger the animation
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);

    // Remove the notification after 3 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        // Remove the element from the DOM after the animation completes
        setTimeout(() => {
            container.removeChild(notification);
        }, 500);
    }, 3000);
}

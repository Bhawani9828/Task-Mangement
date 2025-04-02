

// authService.js
export const checkTokenExpiry = (onExpire) => {
    const expiryTime = Number(localStorage.getItem("token_expiry")); 
    if (!expiryTime) return;

    const timeLeft = expiryTime - Date.now();
    
    if (timeLeft <= 120000) { // 2 min se kam bache toh modal open karo
        onExpire();
    }

    if (timeLeft <= 0) {
        onExpire(true); // Agar time finish ho gaya toh direct logout
    }
};

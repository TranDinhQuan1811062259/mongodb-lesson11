const jwt = require('jsonwebtoken');

// Đảm bảo secret key khớp 100% với file authController.js
const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET || 'your_secret_key';

// 1. Xác thực Token
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: "Truy cập bị từ chối! Thiếu Access Token." });
    }

    jwt.verify(token, ACCESS_TOKEN_SECRET, (err, decodedUser) => {
        if (err) {
            return res.status(403).json({ 
                message: "Access Token không hợp lệ hoặc đã hết hạn!",
                error: err.message 
            });
        }
        
        // Gắn thông tin người dùng vào req
        req.user = decodedUser; 
        next();
    });
};

// 2. Middleware kiểm tra quyền
const authorize = (roles = []) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ message: "Bạn cần đăng nhập để thực hiện hành động này!" });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ message: "Bạn không có quyền thực hiện hành động này!" });
        }
        
        next();
    };
};

module.exports = {
    authenticateToken,
    authorize
};
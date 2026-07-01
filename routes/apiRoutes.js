const express = require('express');
const router = express.Router();

// Import các Controller
const authController = require('../controllers/authController');
const propertyController = require('../controllers/propertyController');
const customerController = require('../controllers/customerController');
const depositOrderController = require('../controllers/depositOrderController');

// Import Middleware
const { authenticateToken, authorize } = require('../middlewares/authMiddleware');

// ==========================================
// ROUTES AUTH (Đăng ký/Đăng nhập)
// ==========================================
router.post('/register', authController.register);
router.post('/login', authController.login);

// ==========================================
// ROUTES KHÁCH HÀNG (Customers)
// ==========================================
// Lưu ý: Đảm bảo customerController có export hàm getAllCustomers
router.get('/customers', authenticateToken, authorize(['Manager', 'Employee']), customerController.getAllCustomers);

// ==========================================
// ROUTES BẤT ĐỘNG SẢN (Property)
// ==========================================
router.get('/properties', propertyController.getAllProperties);
router.post('/properties', 
    authenticateToken, 
    authorize(['Manager', 'Employee']), 
    propertyController.createProperty
);
router.put('/properties/:id', 
    authenticateToken, 
    authorize(['Manager', 'Employee']), 
    propertyController.updateProperty
);

// ==========================================
// ROUTES ĐƠN CỌC (DepositOrders)
// ==========================================
router.post('/deposit-orders', 
    authenticateToken, 
    authorize(['Customer']), 
    depositOrderController.createDeposit
);

router.get('/customers/my-orders', 
    authenticateToken, 
    authorize(['Customer']), 
    depositOrderController.getMyOrders
);

router.get('/deposit-orders', 
    authenticateToken, 
    authorize(['Manager', 'Employee']), 
    depositOrderController.getAllDepositOrders
);

module.exports = router;
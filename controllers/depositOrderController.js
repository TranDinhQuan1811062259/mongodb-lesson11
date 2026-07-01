// controllers/depositOrderController.js
const DepositOrder = require('../models/orderModel');
const Customer = require('../models/customerModel');

// 1. Tạo đơn đặt cọc
exports.createDeposit = async (req, res) => {
    try {
        const { propertyId, amount } = req.body;
        // Đảm bảo req.user tồn tại
        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: "Token không hợp lệ hoặc thiếu thông tin người dùng!" });
        }

        const accountIdFromToken = req.user.id; 

        // Tìm customer dựa trên accountId
        const customer = await Customer.findOne({ accountId: accountIdFromToken });
        
        if (!customer) {
            return res.status(404).json({ 
                message: "Không tìm thấy thông tin khách hàng hợp lệ!",
                debug: "Không tìm thấy Customer với accountId: " + accountIdFromToken 
            });
        }

        const newOrder = new DepositOrder({
            customerId: customer._id,
            propertyId,
            amount,
            status: 'Pending',
            depositDate: new Date()
        });

        await newOrder.save();
        res.status(201).json({ message: "Đặt cọc thành công!", order: newOrder });
    } catch (error) {
        res.status(400).json({ message: "Lỗi hệ thống khi tạo đơn cọc", error: error.message });
    }
};

// 2. Xem danh sách đơn của chính mình
exports.getMyOrders = async (req, res) => {
    try {
        if (!req.user || !req.user.id) return res.status(401).json({ message: "Không xác thực được người dùng" });

        const customer = await Customer.findOne({ accountId: req.user.id });
        
        if (!customer) return res.status(404).json({ message: "Khách hàng không tồn tại" });

        const orders = await DepositOrder.find({ customerId: customer._id })
                                         .populate('customerId', 'name email')
                                         .populate('propertyId');
        
        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({ message: "Lỗi server", error: error.message });
    }
};

// 3. XEM TẤT CẢ ĐƠN CỌC (Manager/Employee)
exports.getAllDepositOrders = async (req, res) => {
    try {
        const { page = 1, limit = 10, sort, status } = req.query;
        const pageNumber = Math.max(1, parseInt(page));
        const limitNumber = Math.max(1, parseInt(limit));

        const filter = {};
        if (status) filter.status = status;

        const sortOptions = sort ? { [sort]: -1 } : { depositDate: -1 };

        const orders = await DepositOrder.find(filter)
            .populate('customerId', 'name email')
            .populate('propertyId')
            .sort(sortOptions)
            .skip((pageNumber - 1) * limitNumber)
            .limit(limitNumber);

        const total = await DepositOrder.countDocuments(filter);

        res.status(200).json({
            total,
            page: pageNumber,
            pages: Math.ceil(total / limitNumber) || 0,
            orders
        });
    } catch (error) {
        res.status(500).json({ message: "Lỗi khi lấy danh sách đơn cọc", error: error.message });
    }
};
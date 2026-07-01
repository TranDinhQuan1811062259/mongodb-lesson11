const Account = require('../models/accountModel');
const Customer = require('../models/customerModel');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// Sử dụng chung 1 biến môi trường để tránh lỗi invalid signature
const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET || 'your_secret_key';

// 1. ĐĂNG KÝ
exports.register = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newAccount = new Account({
            email,
            password: hashedPassword,
            role: role || 'Customer',
            isActive: true
        });
        await newAccount.save();

        // NẾU LÀ CUSTOMER, TẠO THÊM DOCUMENT TRONG COLLECTION CUSTOMERS
        if (newAccount.role === 'Customer') {
            const newCustomer = new Customer({
                _id: newAccount._id,
                name: name || "Khách hàng mới",
                email: email,
                accountId: newAccount._id
            });
            await newCustomer.save();
        }

        res.status(201).json({ message: "Đăng ký thành công!", accountId: newAccount._id });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// 2. ĐĂNG NHẬP
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const account = await Account.findOne({ email });
        if (!account) return res.status(400).json({ message: "Email không tồn tại!" });

        const isMatch = await bcrypt.compare(password, account.password);
        if (!isMatch) return res.status(400).json({ message: "Mật khẩu không chính xác!" });

        // TẠO TOKEN với secret key đã đồng bộ
        const token = jwt.sign(
            { id: account._id, role: account.role }, 
            ACCESS_TOKEN_SECRET, 
            { expiresIn: '1h' }
        );

        res.status(200).json({ 
            message: "Đăng nhập thành công!", 
            token: token,
            role: account.role 
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
const Product = require('../models/product');
const Category = require('../models/category');
const mongoose = require('mongoose');

class CustomerController {

    async home(req, res) {
        try {
            const { category, search } = req.query;
            const matchStage = { isDeleted: false };

            if (category) {
                matchStage.category = new mongoose.Types.ObjectId(category);
            }

            if (search) {
                matchStage.$or = [
                    { name: { $regex: search, $options: 'i' } },
                    { description: { $regex: search, $options: 'i' } }
                ];
            }

            const categories = await Category.find({ isDeleted: false });

            const products = await Product.aggregate([
                { $match: matchStage },
                {
                    $lookup: {
                        from: 'categories',
                        localField: 'category',
                        foreignField: '_id',
                        as: 'category'
                    }
                },
                { $unwind: '$category' }
            ]);

            res.render('customer/index', { categories, products, selectedCategory: category, search });
        } catch (err) {
            console.error(err);
            res.status(500).send('Server Error');
        }
    }

    async productDetails(req, res) {
        try {
            const products = await Product.aggregate([
                { $match: { slug: req.params.slug, isDeleted: false } },
                {
                    $lookup: {
                        from: 'categories',
                        localField: 'category',
                        foreignField: '_id',
                        as: 'category'
                    }
                },
                { $unwind: '$category' }
            ]);

            if (!products.length) {
                return res.status(404).send('Product not found');
            }

            res.render('customer/detail', { product: products[0] });
        } catch (err) {
            console.error(err);
            res.status(500).send('Server Error');
        }
    }

}

module.exports = new CustomerController();

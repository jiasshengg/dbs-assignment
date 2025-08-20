const { PrismaClient } = require('@prisma/client');
const { EMPTY_RESULT_ERROR, SQL_ERROR_CODE, UNIQUE_VIOLATION_ERROR } = require('../errors');


const prisma = new PrismaClient();

module.exports.createCartItems = async (data, callback) => {
    try {
        const result = await prisma.cart.upsert({
            where: {
                userid_productid: {
                    userid: data.userid,
                    productid: data.productid
                }
            },
            update: {
                quantity: {
                    increment: data.quantity 
                },
                updatedAt: new Date() 
            },
            create: {
                userid: data.userid,
                productid: data.productid,
                quantity: data.quantity,
                createdAt: new Date() 
            }
        });
        
        if (callback) callback(null, { rows: [result] });
        return result;
    } catch (error) {
        if (callback) callback(error);
        throw error;
    }
};

module.exports.updateCartItems = async function updateCartItems(quantity, productId, userId) {
    try {
        const result = await prisma.cart.updateMany({
            where: {
                productid: productId,
                userid: userId
            },
            data: {
                quantity: quantity
            }
        });
        
        return [result]; 
    } catch (error) {
        throw error;
    }
};

module.exports.deleteCartItems = async function deleteCartItems(userId, productId) {
    try {
        const result = await prisma.cart.deleteMany({
            where: {
                userid: userId,
                productid: productId
            }
        });

        return result ;

    } catch (error) {
        throw error;
    }
};

module.exports.retrieveCartItems = async function retrieveCartItems(userId) {
    try {
        const result = await prisma.cart.findMany({
            where: {
                userid: userId
            },
            include: {
                product: true 
            }
        });
        
        return result;
    } catch (error) {
        throw error;
    }
};

module.exports.retrieveCartSummary = async function retrieveCartSummary(userId) {
    const cartItems = await prisma.cart.findMany({
        where: { userid: userId },
        select: {
            quantity: true,
            product: {
                select: { unitPrice: true }
            }
        }
    });

    let totalQuantity = 0;
    let totalPrice = 0;

    cartItems.forEach(item => {
        totalQuantity += item.quantity;
        totalPrice += Number(item.product.unitPrice) * item.quantity;
    });

    return {
        cartSummary: {
            totalQuantity,
            totalPrice
        }
    };
};
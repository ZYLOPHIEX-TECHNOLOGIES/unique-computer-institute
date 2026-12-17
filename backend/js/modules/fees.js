
/* =========================================
   UCTI — FEES MANAGEMENT MODULE
   File: js/modules/fees.js
========================================= */

import {
    showNotification
} from "../app.js";

import {
    USER_ROLES,
    hasRole
} from "../auth.js";


/* =========================================
   1. FEE STATE
========================================= */

export const feeState = {
    records: [],
    payments: []
};


/* =========================================
   2. ADMIN ACCESS
========================================= */

function checkFeeAccess() {

    if (!hasRole(USER_ROLES.ADMIN)) {

        showNotification(
            "Admin permission required.",
            "error"
        );

        return false;
    }

    return true;
}


/* =========================================
   3. GENERATE RECEIPT NUMBER
========================================= */

function generateReceiptNumber() {

    return "UCTI-RCP-" +
        Date.now().toString().slice(-8);

}


/* =========================================
   4. CREATE STUDENT FEE RECORD
========================================= */

export function createFeeRecord(data) {

    if (!checkFeeAccess()) return null;

    const totalFee = Number(data.totalFee);

    if (
        !data.studentId ||
        !Number.isFinite(totalFee) ||
        totalFee < 0
    ) {

        showNotification(
            "Valid student ID and fee amount are required.",
            "warning"
        );

        return null;
    }

    const record = {

        id: crypto.randomUUID(),

        studentId: String(data.studentId),

        course: String(data.course || ""),

        totalFee,

        paidAmount: 0,

        balance: totalFee,

        createdAt: new Date().toISOString()

    };

    feeState.records.push(record);

    showNotification(
        "Fee record created.",
        "success"
    );

    return record;

}


/* =========================================
   5. ADD PAYMENT
========================================= */

export function addPayment(data) {

    if (!checkFeeAccess()) return null;

    const record = feeState.records.find(
        item => item.id === data.feeRecordId
    );

    const amount = Number(data.amount);

    if (!record) {

        showNotification(
            "Fee record not found.",
            "error"
        );

        return null;
    }

    if (
        !Number.isFinite(amount) ||
        amount <= 0 ||
        amount > record.balance
    ) {

        showNotification(
            "Invalid payment amount.",
            "warning"
        );

        return null;
    }

    const payment = {

        id: crypto.randomUUID(),

        receiptNumber: generateReceiptNumber(),

        feeRecordId: record.id,

        studentId: record.studentId,

        amount,

        paymentMode: data.paymentMode || "Cash",

        reference: data.reference || "",

        paidAt: new Date().toISOString()

    };

    record.paidAmount += amount;

    record.balance = Math.max(
        0,
        record.totalFee - record.paidAmount
    );

    feeState.payments.push(payment);

    showNotification(
        "Payment recorded successfully.",
        "success"
    );

    return payment;

}


/* =========================================
   6. GET STUDENT FEE SUMMARY
========================================= */

export function getStudentFeeSummary(studentId) {

    if (!checkFeeAccess()) return [];

    return feeState.records
        .filter(record => record.studentId === String(studentId))
        .map(record => ({

            ...record,

            status:
                record.balance === 0
                    ? "Paid"
                    : record.paidAmount > 0
                        ? "Partial"
                        : "Pending"

        }));

}


/* =========================================
   7. GET PAYMENT HISTORY
========================================= */

export function getPaymentHistory(feeRecordId) {

    if (!checkFeeAccess()) return [];

    return feeState.payments.filter(
        payment => payment.feeRecordId === feeRecordId
    );

}


/* =========================================
   8. RECEIPT DATA
========================================= */

export function getReceipt(receiptNumber) {

    if (!checkFeeAccess()) return null;

    return feeState.payments.find(
        payment => payment.receiptNumber === receiptNumber
    ) || null;

}


/* =========================================
   9. MODULE INITIALIZATION
========================================= */

export function initFeesModule() {

    console.log("UCTI Fees module initialized.");

}

import { DataTypes } from "sequelize";

export const createPaymentHistoryModel = (sequelize) => {
  const PaymentHistory = sequelize.define(
    "PaymentHistory",
    {
      paymentId: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        unique:true,
        allowNull: false,
        primaryKey: true,
      },
      transactionType: {
        type: DataTypes.ENUM("InterviewFee", "Subscription"),
        allowNull: false,
      },
      paymentMethod: {
        type: DataTypes.ENUM("CreditCard", "BankTransfer"),
        allowNull: false,
      },
      paymentAmount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
      paymentStatus: {
        type: DataTypes.ENUM("pending", "completed"),
        allowNull: false,
      },
      paymentDate: {
        type: DataTypes.STRING,
        allowNull: false,
      },
    },
    {
      timestamps: true,
    }
  );

  return PaymentHistory;
};

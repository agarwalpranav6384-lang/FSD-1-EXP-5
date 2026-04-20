const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User"
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    comment: {
      type: String,
      trim: true,
      maxlength: 300
    }
  },
  { _id: false }
);

const variantSchema = new mongoose.Schema(
  {
    sku: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    color: {
      type: String,
      required: true,
      trim: true
    },
    price: {
      type: Number,
      required: true,
      min: 0
    },
    stock: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      required: true,
      trim: true
    },
    variants: {
      type: [variantSchema],
      default: []
    },
    reviews: {
      type: [reviewSchema],
      default: []
    },
    avgRating: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

productSchema.index({ category: 1, name: 1 });
productSchema.index({ "variants.sku": 1 });
productSchema.index({ avgRating: -1 });

productSchema.methods.recalculateAverageRating = function recalculateAverageRating() {
  if (!this.reviews.length) {
    this.avgRating = 0;
    return this.avgRating;
  }

  const total = this.reviews.reduce((sum, review) => sum + review.rating, 0);
  this.avgRating = Number((total / this.reviews.length).toFixed(1));
  return this.avgRating;
};

productSchema.methods.updateVariantStock = function updateVariantStock(sku, delta) {
  const variant = this.variants.find((item) => item.sku === sku);

  if (!variant) {
    throw new Error("Variant not found");
  }

  variant.stock = Math.max(0, variant.stock + delta);
  return variant;
};

productSchema.statics.aggregateInventoryByCategory = function aggregateInventoryByCategory() {
  return this.aggregate([
    { $unwind: "$variants" },
    {
      $group: {
        _id: "$category",
        totalStock: { $sum: "$variants.stock" },
        averagePrice: { $avg: "$variants.price" },
        productCount: { $addToSet: "$_id" }
      }
    },
    {
      $project: {
        category: "$_id",
        totalStock: 1,
        averagePrice: { $round: ["$averagePrice", 2] },
        productCount: { $size: "$productCount" },
        _id: 0
      }
    },
    { $sort: { totalStock: -1 } }
  ]);
};

module.exports = mongoose.model("Product", productSchema);
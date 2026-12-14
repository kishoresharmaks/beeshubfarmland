import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IProductVariant {
  _id?: string;
  name: string;      // e.g. "250g", "500g", "1kg"
  mrp: number;       // e.g. 250
  price: number;     // e.g. 199
  mrpSgd?: number;
  priceSgd?: number;
  quantity: number;  // stock for variant
  discount?: number;
}

export interface IProduct extends Document {
  name: string;
  description: string;
  image: string;
  homepageImage?: string;
  mrp: number;
  price: number;
  mrpSgd?: number;
  priceSgd?: number;
  discount?: number;
  quantity: number;
  gst: number;
  category?: string;
  subcategory?: string;
  brand?: string;
  showOnHomepage?: boolean;
  homepageOrder?: number;
  coaUrl?: string;
  b2bChecklist?: string[];
  b2bSupplyIndicators?: Array<{
    title: string;
    subtitle: string;
    icon?: string;
  }>;
  variants?: IProductVariant[];
  createdAt: Date;
  updatedAt: Date;
}

const VariantSchema: Schema = new Schema({
  name: { type: String, required: true },
  mrp: { type: Number, required: true, min: 0 },
  price: { type: Number, required: true, min: 0 },
  mrpSgd: { type: Number, min: 0 },
  priceSgd: { type: Number, min: 0 },
  quantity: { type: Number, required: true, min: 0, default: 10 },
  discount: { type: Number, default: 0 },
});

// Pre-save hook on variant to calculate discount percentage
VariantSchema.pre('save', function (this: any, next) {
  if (this.mrp > 0 && this.price > 0 && this.mrp > this.price) {
    this.discount = Math.round(((Number(this.mrp) - Number(this.price)) / Number(this.mrp)) * 100);
  } else if (Number(this.price) <= 0) {
    this.discount = 0;
  }
  next();
});

const ProductSchema: Schema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    image: { type: String, required: true },
    homepageImage: { type: String, default: '', trim: true },
    mrp: { type: Number, required: true, min: 0 },
    price: { type: Number, required: true, min: 0 },
    mrpSgd: { type: Number, min: 0 },
    priceSgd: { type: Number, min: 0 },
    discount: { type: Number, default: 0 },
    quantity: { type: Number, required: true, min: 0, default: 1 },
    gst: { type: Number, required: true, min: 0, default: 18 },
    category: { type: String, default: 'General' },
    subcategory: { type: String, default: '', trim: true, index: true },
    brand: { type: String, default: '', trim: true },
    showOnHomepage: { type: Boolean, default: false, index: true },
    homepageOrder: { type: Number, default: 0 },
    coaUrl: { type: String, default: '', trim: true },
    b2bChecklist: { type: [String], default: [] },
    b2bSupplyIndicators: [
      {
        title: { type: String, default: '', trim: true },
        subtitle: { type: String, default: '', trim: true },
        icon: { type: String, default: 'leaf', trim: true },
      },
    ],
    variants: [VariantSchema],
  },
  { timestamps: true }
);

// Indexes to optimize MongoDB Atlas queries & avoid 32MB memory sort limit
ProductSchema.index({ createdAt: -1 });
ProductSchema.index({ category: 1, createdAt: -1 });
ProductSchema.index({ name: 'text', description: 'text' });

// Pre-save hook to calculate discount percentage if not manually specified
ProductSchema.pre('save', function (this: IProduct, next) {
  if (this.mrp > 0 && this.price > 0 && this.mrp > this.price) {
    this.discount = Math.round(((this.mrp - this.price) / this.mrp) * 100);
  } else if (Number(this.price) <= 0) {
    this.discount = 0;
  }
  next();
});

const Product: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema);

export default Product;

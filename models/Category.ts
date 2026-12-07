import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICategory extends Document {
  name: string;
  parentId?: mongoose.Types.ObjectId | string | null;
  showOnHomepage?: boolean;
  homepageOrder?: number;
  createdAt: Date;
  updatedAt: Date;
}

const CategorySchema: Schema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    parentId: { type: Schema.Types.ObjectId, ref: 'Category', default: null, index: true },
    showOnHomepage: { type: Boolean, default: false, index: true },
    homepageOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

CategorySchema.index({ name: 1, parentId: 1 }, { unique: true });

const Category: Model<ICategory> =
  mongoose.models.Category || mongoose.model<ICategory>('Category', CategorySchema);

export default Category;

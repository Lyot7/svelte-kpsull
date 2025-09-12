import { pgTable, integer, text, timestamp, varchar, decimal, boolean, pgEnum, uuid } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Enums
export const userRoleEnum = pgEnum('user_role', ['client', 'creator']);
export const subscriptionTypeEnum = pgEnum('subscription_type', ['monthly', 'annual']);
export const subscriptionStatusEnum = pgEnum('subscription_status', ['active', 'inactive', 'expired']);
export const orderStatusEnum = pgEnum('order_status', ['pending', 'paid', 'shipped', 'delivered', 'cancelled']);
export const shippingProviderEnum = pgEnum('shipping_provider', ['mondial_relay', 'chronopost', 'colissimo']);
export const categoryTypeEnum = pgEnum('category_type', ['homme', 'femme', 'accessoire', 'vetements']);

// Tables pour l'authentification (Lucia)
export const user = pgTable('user', {
	id: text('id').primaryKey(),
	email: varchar('email', { length: 255 }).notNull().unique(),
	hashedPassword: varchar('hashed_password', { length: 255 }).notNull(),
	role: userRoleEnum('role').notNull().default('client'),
	firstName: varchar('first_name', { length: 100 }).notNull(),
	lastName: varchar('last_name', { length: 100 }).notNull(),
	phone: varchar('phone', { length: 20 }),
	avatar: text('avatar'), // URL de l'avatar du créateur
	isEmailVerified: boolean('is_email_verified').notNull().default(false),
	createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
	updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow()
});

export const session = pgTable('session', {
	id: text('id').primaryKey(),
	userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
	expiresAt: timestamp('expires_at', { withTimezone: true, mode: 'date' }).notNull()
});

// Table pour les tokens de réinitialisation de mot de passe
export const passwordResetTokens = pgTable('password_reset_tokens', {
	id: uuid('id').primaryKey().defaultRandom(),
	userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
	token: text('token').notNull().unique(),
	expiresAt: timestamp('expires_at', { withTimezone: true, mode: 'date' }).notNull(),
	createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow()
});

// Table pour les adresses
export const address = pgTable('address', {
	id: uuid('id').primaryKey().defaultRandom(),
	userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
	street: varchar('street', { length: 255 }).notNull(),
	city: varchar('city', { length: 100 }).notNull(),
	postalCode: varchar('postal_code', { length: 10 }).notNull(),
	country: varchar('country', { length: 100 }).notNull().default('France'),
	isDefault: boolean('is_default').notNull().default(false),
	createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow()
});

// Table pour les abonnements créateurs
export const subscription = pgTable('subscription', {
	id: uuid('id').primaryKey().defaultRandom(),
	userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
	type: subscriptionTypeEnum('type').notNull(),
	status: subscriptionStatusEnum('status').notNull().default('active'),
	isActive: boolean('is_active').notNull().default(true),
	isCancelled: boolean('is_cancelled').notNull().default(false),
	startDate: timestamp('start_date', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
	endDate: timestamp('end_date', { withTimezone: true, mode: 'date' }).notNull(),
	price: decimal('price', { precision: 10, scale: 2 }).notNull(), // 100.00 ou 1000.00
	stripeSubscriptionId: varchar('stripe_subscription_id', { length: 255 }),
	stripeCustomerId: varchar('stripe_customer_id', { length: 255 }),
	createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
	updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow()
});

// Table pour les catégories de produits
export const category = pgTable('category', {
	id: uuid('id').primaryKey().defaultRandom(),
	name: varchar('name', { length: 100 }).notNull(),
	type: categoryTypeEnum('type').notNull(),
	parentId: uuid('parent_id'), // Pour les sous-catégories
	slug: varchar('slug', { length: 100 }).notNull().unique(),
	createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow()
});

// Table pour les produits
export const product = pgTable('product', {
	id: uuid('id').primaryKey().defaultRandom(),
	creatorId: text('creator_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
	categoryId: uuid('category_id').notNull().references(() => category.id),
	name: varchar('name', { length: 255 }).notNull(),
	description: text('description').notNull(),
	price: decimal('price', { precision: 10, scale: 2 }).notNull(),
	images: text('images').array(), // Array de URLs d'images
	stock: integer('stock').notNull().default(0),
	isActive: boolean('is_active').notNull().default(true),
	slug: varchar('slug', { length: 255 }).notNull().unique(),
	createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
	updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow()
});

// Table pour le panier
export const cartItem = pgTable('cart_item', {
	id: uuid('id').primaryKey().defaultRandom(),
	userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
	productId: uuid('product_id').notNull().references(() => product.id, { onDelete: 'cascade' }),
	quantity: integer('quantity').notNull().default(1),
	createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow()
});

// Table pour les commandes
export const order = pgTable('order', {
	id: uuid('id').primaryKey().defaultRandom(),
	clientId: text('client_id').notNull().references(() => user.id),
	totalAmount: decimal('total_amount', { precision: 10, scale: 2 }).notNull(),
	platformCommission: decimal('platform_commission', { precision: 10, scale: 2 }).notNull(), // 5%
	shippingCost: decimal('shipping_cost', { precision: 10, scale: 2 }).notNull(),
	shippingProvider: shippingProviderEnum('shipping_provider').notNull(),
	shippingAddressId: uuid('shipping_address_id').notNull().references(() => address.id),
	status: orderStatusEnum('status').notNull().default('pending'),
	trackingNumber: varchar('tracking_number', { length: 100 }),
	stripePaymentIntentId: varchar('stripe_payment_intent_id', { length: 255 }),
	createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
	updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow()
});

// Table pour les articles de commande
export const orderItem = pgTable('order_item', {
	id: uuid('id').primaryKey().defaultRandom(),
	orderId: uuid('order_id').notNull().references(() => order.id, { onDelete: 'cascade' }),
	productId: uuid('product_id').notNull().references(() => product.id),
	creatorId: text('creator_id').notNull().references(() => user.id),
	quantity: integer('quantity').notNull(),
	unitPrice: decimal('unit_price', { precision: 10, scale: 2 }).notNull(),
	totalPrice: decimal('total_price', { precision: 10, scale: 2 }).notNull(),
	createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow()
});

// Relations Drizzle
export const userRelations = relations(user, ({ many }) => ({
	sessions: many(session),
	addresses: many(address),
	subscriptions: many(subscription),
	products: many(product),
	cartItems: many(cartItem),
	orders: many(order),
	createdOrderItems: many(orderItem),
	passwordResetTokens: many(passwordResetTokens)
}));

export const sessionRelations = relations(session, ({ one }) => ({
	user: one(user, { fields: [session.userId], references: [user.id] })
}));

export const addressRelations = relations(address, ({ one, many }) => ({
	user: one(user, { fields: [address.userId], references: [user.id] }),
	orders: many(order)
}));

export const subscriptionRelations = relations(subscription, ({ one }) => ({
	user: one(user, { fields: [subscription.userId], references: [user.id] })
}));

export const categoryRelations = relations(category, ({ one, many }) => ({
	parent: one(category, { fields: [category.parentId], references: [category.id] }),
	children: many(category),
	products: many(product)
}));

export const productRelations = relations(product, ({ one, many }) => ({
	creator: one(user, { fields: [product.creatorId], references: [user.id] }),
	category: one(category, { fields: [product.categoryId], references: [category.id] }),
	cartItems: many(cartItem),
	orderItems: many(orderItem)
}));

export const cartItemRelations = relations(cartItem, ({ one }) => ({
	user: one(user, { fields: [cartItem.userId], references: [user.id] }),
	product: one(product, { fields: [cartItem.productId], references: [product.id] })
}));

export const orderRelations = relations(order, ({ one, many }) => ({
	client: one(user, { fields: [order.clientId], references: [user.id] }),
	shippingAddress: one(address, { fields: [order.shippingAddressId], references: [address.id] }),
	items: many(orderItem)
}));

export const orderItemRelations = relations(orderItem, ({ one }) => ({
	order: one(order, { fields: [orderItem.orderId], references: [order.id] }),
	product: one(product, { fields: [orderItem.productId], references: [product.id] }),
	creator: one(user, { fields: [orderItem.creatorId], references: [user.id] })
}));

// Types TypeScript exportés
export type Session = typeof session.$inferSelect;
export type User = typeof user.$inferSelect;
export type Address = typeof address.$inferSelect;
export type Subscription = typeof subscription.$inferSelect;
export type Category = typeof category.$inferSelect;
export type Product = typeof product.$inferSelect;
export type CartItem = typeof cartItem.$inferSelect;
export type Order = typeof order.$inferSelect;
export type OrderItem = typeof orderItem.$inferSelect;
export type PasswordResetToken = typeof passwordResetTokens.$inferSelect;

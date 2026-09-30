import { relations } from "drizzle-orm";
import { users, organizations, members, invitations } from "./auth";
import {
  vendors,
  categories,
  vendorPhotos,
  staff,
  services,
  staffServices,
  workingHours,
  timeOff,
  bookings,
  payments,
  refunds,
  payouts,
  reviews,
} from "./marketplace";

export const usersRelations = relations(users, ({ many }) => ({
  memberships: many(members),
  bookings: many(bookings),
  reviews: many(reviews),
}));

export const organizationsRelations = relations(organizations, ({ one, many }) => ({
  vendor: one(vendors, {
    fields: [organizations.id],
    references: [vendors.organizationId],
  }),
  members: many(members),
  invitations: many(invitations),
}));

export const vendorsRelations = relations(vendors, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [vendors.organizationId],
    references: [organizations.id],
  }),
  category: one(categories, {
    fields: [vendors.categoryId],
    references: [categories.id],
  }),
  photos: many(vendorPhotos),
  staff: many(staff),
  services: many(services),
  timeOff: many(timeOff),
  bookings: many(bookings),
  payouts: many(payouts),
  reviews: many(reviews),
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
  vendors: many(vendors),
}));

export const vendorPhotosRelations = relations(vendorPhotos, ({ one }) => ({
  vendor: one(vendors, {
    fields: [vendorPhotos.vendorId],
    references: [vendors.id],
  }),
}));

export const staffRelations = relations(staff, ({ one, many }) => ({
  vendor: one(vendors, {
    fields: [staff.vendorId],
    references: [vendors.id],
  }),
  user: one(users, {
    fields: [staff.userId],
    references: [users.id],
  }),
  staffServices: many(staffServices),
  workingHours: many(workingHours),
  timeOff: many(timeOff),
  bookings: many(bookings),
}));

export const servicesRelations = relations(services, ({ one, many }) => ({
  vendor: one(vendors, {
    fields: [services.vendorId],
    references: [vendors.id],
  }),
  staffServices: many(staffServices),
  bookings: many(bookings),
}));

export const staffServicesRelations = relations(staffServices, ({ one }) => ({
  staff: one(staff, {
    fields: [staffServices.staffId],
    references: [staff.id],
  }),
  service: one(services, {
    fields: [staffServices.serviceId],
    references: [services.id],
  }),
}));

export const workingHoursRelations = relations(workingHours, ({ one }) => ({
  staff: one(staff, {
    fields: [workingHours.staffId],
    references: [staff.id],
  }),
}));

export const timeOffRelations = relations(timeOff, ({ one }) => ({
  vendor: one(vendors, {
    fields: [timeOff.vendorId],
    references: [vendors.id],
  }),
  staff: one(staff, {
    fields: [timeOff.staffId],
    references: [staff.id],
  }),
}));

export const bookingsRelations = relations(bookings, ({ one, many }) => ({
  vendor: one(vendors, {
    fields: [bookings.vendorId],
    references: [vendors.id],
  }),
  staff: one(staff, {
    fields: [bookings.staffId],
    references: [staff.id],
  }),
  service: one(services, {
    fields: [bookings.serviceId],
    references: [services.id],
  }),
  customer: one(users, {
    fields: [bookings.customerId],
    references: [users.id],
  }),
  payments: many(payments),
  review: one(reviews, {
    fields: [bookings.id],
    references: [reviews.bookingId],
  }),
}));

export const paymentsRelations = relations(payments, ({ one, many }) => ({
  booking: one(bookings, {
    fields: [payments.bookingId],
    references: [bookings.id],
  }),
  refunds: many(refunds),
}));

export const refundsRelations = relations(refunds, ({ one }) => ({
  payment: one(payments, {
    fields: [refunds.paymentId],
    references: [payments.id],
  }),
}));

export const payoutsRelations = relations(payouts, ({ one }) => ({
  vendor: one(vendors, {
    fields: [payouts.vendorId],
    references: [vendors.id],
  }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  booking: one(bookings, {
    fields: [reviews.bookingId],
    references: [bookings.id],
  }),
  vendor: one(vendors, {
    fields: [reviews.vendorId],
    references: [vendors.id],
  }),
  customer: one(users, {
    fields: [reviews.customerId],
    references: [users.id],
  }),
}));

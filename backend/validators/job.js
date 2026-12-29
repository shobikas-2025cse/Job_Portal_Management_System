const { z } = require("zod");
const { employmentTypes, workplaceTypes, statuses } = require("../models/Job");

const text = max => z.string().trim().min(1).max(max);
const salary = z.number().nonnegative().max(Number.MAX_SAFE_INTEGER).nullable();
const deadline = z.union([z.iso.date(), z.iso.datetime({ offset: true })])
  .transform(value => new Date(value.length === 10 ? value + "T23:59:59.999Z" : value))
  .refine(date => date > new Date(), "Choose a future deadline.").nullable();

const create = z.strictObject({
  title: text(150),
  companyName: text(150),
  location: text(150),
  description: text(10000),
  requirements: z.string().trim().max(5000).optional(),
  responsibilities: z.string().trim().max(5000).optional(),
  employmentType: z.enum(employmentTypes),
  workplaceType: z.enum(workplaceTypes),
  salaryMin: salary.optional(),
  salaryMax: salary.optional(),
  skills: z.array(text(60)).max(30).optional(),
  applicationDeadline: deadline.optional(),
  status: z.enum(statuses).optional(),
});

const integer = max => z.string().regex(/^[1-9]\d{0,4}$/).transform(Number).pipe(z.number().max(max));
const list = z.strictObject({
  mine: z.enum(["true", "false"]).optional(),
  search: text(100).optional(),
  location: text(150).optional(),
  employmentType: z.enum(employmentTypes).optional(),
  workplaceType: z.enum(workplaceTypes).optional(),
  page: integer(10000).default(1),
  limit: integer(50).default(12),
});

module.exports = {
  create, list,
  update: create.partial().refine(data => Object.keys(data).length, "Provide a field to update."),
};

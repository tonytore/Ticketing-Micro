import { RequireAuth, validate } from "@salemticket/common";
import { Router } from "express";
import { getSpecificTicketSchema, getTicketSchema, ticketCreateSchema, ticketUpdateSchema } from "./ricket.schema.js";
import { createTickets, getAllTickets, getSpecificTickets, updateTickets } from "./ticket.controller.js";

const router = Router();

router.post("/", RequireAuth, validate(ticketCreateSchema), createTickets);
router.get("/", RequireAuth, validate(getTicketSchema), getAllTickets);
router.get("/:id", RequireAuth, validate(getSpecificTicketSchema), getSpecificTickets);
router.put("/:id", RequireAuth, validate(ticketUpdateSchema), updateTickets);


export { router as ticketRouter };

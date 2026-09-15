import { Router, type IRouter } from "express";
import healthRouter from "./health";
import haikusRouter from "./haikus";

const router: IRouter = Router();

router.use(healthRouter);
router.use(haikusRouter);

export default router;

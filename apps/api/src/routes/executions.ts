import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db';
import { AuthRequest } from '../middleware/auth';
const router=Router();
router.get('/',async(req:AuthRequest,res)=>{const rows=await prisma.execution.findMany({where:{tenantId:req.user!.tenantId},include:{agent:{select:{name:true}}},orderBy:{createdAt:'desc'},take:50});res.json({data:rows});});
router.post('/',async(req:AuthRequest,res)=>{const schema=z.object({agentId:z.string().uuid(),input:z.record(z.any()),requireApproval:z.boolean().optional()});const p=schema.safeParse(req.body);if(!p.success)return res.status(400).json({error:{code:'VALIDATION_ERROR',message:'agentId and input are required'}});const agent=await prisma.agent.findFirst({where:{id:p.data.agentId,tenantId:req.user!.tenantId,enabled:true}});if(!agent)return res.status(404).json({error:{code:'AGENT_NOT_FOUND',message:'Enabled agent not found in this workspace'}});const run=await prisma.execution.create({data:{tenantId:req.user!.tenantId,agentId:agent.id,input:p.data.input,status:p.data.requireApproval?'WAITING_APPROVAL':'SUCCEEDED',steps:p.data.requireApproval?0:1,tokens:p.data.requireApproval?0:120,output:p.data.requireApproval?undefined:{message:'Demo execution completed. Connect a model provider to enable live AI responses.'},finishedAt:p.data.requireApproval?undefined:new Date()}});if(p.data.requireApproval)await prisma.approval.create({data:{executionId:run.id,requestedAction:'Execute configured agent'}});res.status(201).json({data:run});});
export default router;

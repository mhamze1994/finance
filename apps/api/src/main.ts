import 'reflect-metadata';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { Body, Controller, Get, Module, Post } from '@nestjs/common';
const projects:any[]=[];
@Controller('api/v1') class AppController { @Get('health') health(){ return { status:'ok', service:'financial-analysis-api', database:'not-configured' }; } @Get('projects') list(){ return { data:projects }; } @Post('projects') create(@Body() body:any){ const project={id:randomUUID(),title:body.title,industry:body.industry||'عمومی',baseCurrency:body.baseCurrency||'IRR',constructionPeriods:Number(body.constructionPeriods||0),operationPeriods:Number(body.operationPeriods||0),status:'DRAFT',createdAt:new Date().toISOString()}; projects.unshift(project); return { data:project }; } }
@Module({controllers:[AppController]}) class AppModule{}
async function bootstrap(){ const app=await NestFactory.create(AppModule); app.enableCors(); await app.listen(process.env.PORT ?? 3001,'0.0.0.0'); } bootstrap();

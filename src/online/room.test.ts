import {describe,it,expect} from 'vitest';
import type {RoomMessage} from './room';
describe('friend room protocol',()=>{it('uses explicit serializable game messages',()=>{const message:RoomMessage={type:'move',fen:'fen',pgn:'1. e4',styleId:'demon-slayer',from:'e2',to:'e4',capture:false,mode:'classic'};expect(JSON.parse(JSON.stringify(message))).toEqual(message)})});

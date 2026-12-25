import {describe,it,expect} from 'vitest';
import type {RoomMessage} from './room';
describe('friend room protocol',()=>{it('uses explicit serializable game messages',()=>{const message:RoomMessage={type:'move',fen:'fen',from:'e2',to:'e4',mode:'classic'};expect(JSON.parse(JSON.stringify(message))).toEqual(message)})});

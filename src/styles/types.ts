export type PieceCode = 'k'|'q'|'r'|'b'|'n'|'p';
export type ChessStyle = {
  id:string; name:string; subtitle:string; accent:string; accentSoft:string;
  boardLight:string; boardDark:string; frame:string; surface:string;
  atmosphere:string; motif:string; pieces:Record<PieceCode,{material:string;detail:string;passive:string;active:string}>;
  arena:string; capture:string;
};

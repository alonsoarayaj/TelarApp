'use strict';
/* ---------- history ---------- */
function pushSnap(){undoStack.push(JSON.stringify(story));if(undoStack.length>60)undoStack.shift();updateUndo()}
function snap(){pushSnap();lastKey=null}
function beforeEdit(key){if(key!==lastKey||Date.now()-lastAt>1500)pushSnap();lastKey=key;lastAt=Date.now()}
function updateUndo(){$('btnUndo').disabled=!undoStack.length}
function undo(){
  if(!undoStack.length)return;
  var s=normalize(JSON.parse(undoStack.pop()));
  if(s){story=s;if(selId&&!getP(selId))selId=null;lastKey=null;renderAll();persist()}
  updateUndo();
}

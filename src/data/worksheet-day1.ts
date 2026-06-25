import type { WorksheetDay } from '@/types/worksheet'

/** 第1页：与 PDF 五升六暑假衔接每日一练（1）1:1 对应 */
export const worksheetDay1: WorksheetDay = {
  id: 1,
  title: '五升六暑假衔接每日一练（1）',
  subtitle: '姓名 / 班级 / 学号',
  edition: '26 春五升六© 人教版',
  pageLabel: '第 1 页 共 50 页',
  answerFieldIds: [
    'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8',
    'e1', 'e2', 'e3',
    'x1', 'x2', 'x3',
    'draw1',
    'w1', 'w2',
  ],
  blocks: [
    { type: 'title', text: '五升六暑假衔接每日一练（1）', highlight: '暑假衔接' },
    {
      type: 'meta',
      fields: [
        { id: 'name', label: '姓名' },
        { id: 'class', label: '班级' },
        { id: 'studentNo', label: '学号' },
      ],
    },
    { type: 'section-title', number: '一.', label: '直接写出得数。' },
    {
      type: 'calc-grid',
      items: [
        { id: 'c1', left: '5/9', operator: '+', right: '2/9' },
        { id: 'c2', left: '9/16', operator: '−', right: '3/16' },
        { id: 'c3', left: '1/4', operator: '+', right: '1/5' },
        { id: 'c4', left: '7/15', operator: '+', right: '5/8 + 8/15' },
        { id: 'c5', left: '1', operator: '−', right: '5/6' },
        { id: 'c6', left: '1/2', operator: '−', right: '1/4' },
        { id: 'c7', left: '1/3', operator: '+', right: '5/12' },
        { id: 'c8', left: '7/12', operator: '+', right: '1/5 − 7/12' },
      ],
    },
    { type: 'section-title', number: '二.', label: '脱式计算。', hint: '（能简算的要简算）' },
    {
      type: 'expression-row',
      items: [
        { id: 'e1', parts: ['5/11', '+', '8/14', '+', '6/11'] },
        { id: 'e2', parts: ['1', '−', '13/20', '+', '2/5'] },
        { id: 'e3', parts: ['3/4', '−', '(', '5/6', '−', '1/4', ')'] },
      ],
    },
    { type: 'section-title', number: '三.', label: '解方程。' },
    {
      type: 'equation-row',
      items: [
        { id: 'x1', display: '2/5 + x＝5/8' },
        { id: 'x2', display: 'x − 5/7 ＝ 2/3' },
        { id: 'x3', display: '8/9 − x＝5/6' },
      ],
    },
    {
      type: 'drawing-grid',
      title: '四.画出三角形ABC绕点B顺时针旋转90°后的图形。',
      cols: 15,
      rows: 7,
      triangle: {
        rightAngleAt: 'B',
        points: [
          { label: 'A', col: 4, row: 1 },
          { label: 'B', col: 4, row: 4 },
          { label: 'C', col: 8, row: 4 },
        ],
      },
    },
    { type: 'section-title', number: '五.', label: '解决问题。' },
    {
      type: 'word-problem',
      index: 1,
      text: '一个长方体的抽纸盒（如下图所示），在它的上面有一个长方形小洞，这个抽纸盒的表面积是多少平方厘米？',
      image: '/static/worksheets/day01-tissue-box.jpeg',
      workAreaId: 'w1',
    },
    {
      type: 'word-problem',
      index: 2,
      tag: '思维题',
      text: '有甲、乙两袋糖，甲袋糖有 5/8 kg，如果从甲袋中拿出 1/8 kg 糖放入乙袋，两袋糖就一样重。乙袋糖原有多少千克？两袋糖共有多少千克？',
      workAreaId: 'w2',
    },
  ],
}

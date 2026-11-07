import { acceptanceContext } from './acceptance-context.mjs';
import { acceptanceScenario } from './acceptance-scenario.mjs';
let context;
try {
  context = await acceptanceContext();
  await acceptanceScenario(context);
  console.log('Finished: 3 cross-role acceptance scenarios.');
} catch (error) {
  console.error(error.sqlMessage ? `MySQL: ${error.code}` : error.stack);
  process.exitCode = 1;
} finally {
  if (context) await context.close();
  console.log('Acceptance fixture removed.');
}

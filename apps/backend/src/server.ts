import { createApp } from './app';
import { assertAuthConfigured } from './auth';

assertAuthConfigured();
const port = Number(process.env.PORT ?? 3000);
createApp().listen(port, (error) => {
  if (error) throw error;
  console.log(`http://localhost:${port}`);
});

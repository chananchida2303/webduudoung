import net from 'node:net';

const portArg = process.argv[2] ?? '4200';
const hostArg = process.argv[3] ?? 'localhost';
const port = Number(portArg);

if (!Number.isInteger(port) || port <= 0 || port > 65535) {
  console.error(
    `[webduudoung-app] Invalid port "${portArg}" passed to ensure-port-available.`,
  );
  process.exit(1);
}

const server = net.createServer();
server.unref();

server.once('error', (error) => {
  if (
    error &&
    typeof error === 'object' &&
    'code' in error &&
    error.code === 'EADDRINUSE'
  ) {
    console.error(
      `[webduudoung-app] Port ${port} on host "${hostArg}" is already in use. Stop the existing dev server, then rerun the command.`,
    );
    process.exit(1);
  }

  console.error(error);
  process.exit(1);
});

server.listen(port, hostArg, () => {
  server.close((closeError) => {
    if (closeError) {
      console.error(closeError);
      process.exit(1);
    }

    process.exit(0);
  });
});

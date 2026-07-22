# CertiChain AI

An AI-powered blockchain academic certificate verification system built with React, TypeScript, Express, MongoDB, and Hardhat.

## Project Structure
- `client/` - React frontend
- `server/` - Express + TypeScript backend
- `blockchain/` - Solidity contracts and Hardhat workspace
- `DOCUMENT_STRUCTURE.md` - proposal and report outline

## How To Start The Project
1. Install dependencies in each workspace.
2. Start the blockchain workspace first if you want local contract testing.
3. Run the backend server.
4. Run the frontend client.
5. Connect the frontend to the backend and blockchain as the project grows.

## Start Commands
### Blockchain
```bash
cd blockchain
npm install
npx hardhat compile
npx hardhat test
```

To run a local Hardhat node:
```bash
npx hardhat node
```

### Server
```bash
cd server
npm install
npm run dev
```

### Client
```bash
cd client
npm install
npm run dev
```

## Blockchain Workflow
1. Write or update the Solidity contract.
2. Compile the contract locally.
3. Run the contract tests on Hardhat.
4. Deploy to the local Hardhat node if needed.
5. Move to Sepolia only after the local flow is stable.

## Notes
- Update the relevant README files whenever the code structure or startup process changes.
- Keep Sepolia deployment as the final stage after local testing passes.
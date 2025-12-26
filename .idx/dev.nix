
{ pkgs, ... }: {
  # Add Node.js to the environment
  packages = [ pkgs.nodejs_20 ];

  # Configure the VS Code extensions
  idx.extensions = [ 
    "dbaeumer.vscode-eslint"
    "esbenp.prettier-vscode"
   ];

  # Set up the workspace lifecycle hooks
  idx.workspace = {
    # Run commands when the workspace is first created
    onCreate = {
      npm-install = "npm install";
    };
    # Run commands every time the workspace is (re)started
    onStart = {
      dev-server = "npm run dev";
    };
  };

  # Configure the web preview
  idx.previews = {
    enable = true;
    previews = {
      web = {
        # The command to start the web server
        command = ["npm" "run" "dev" "--" "--port" "$PORT"];
        manager = "web";
      };
    };
  };
}

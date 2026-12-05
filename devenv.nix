{
  # pkgs,
  # lib,
  # config,
  # inputs,
  ...
}:

{
  languages.javascript = {
    enable = true;
    npm.enable = true;
  };
  # https://devenv.sh/basics/
  enterShell = ''
    npm -- version
  '';
}

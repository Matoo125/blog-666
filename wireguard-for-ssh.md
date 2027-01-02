---
layout: layouts/post.njk
title: "Hiding SSH Behind WireGuard"
description: "How to take SSH off the public internet with a WireGuard tunnel: keys, configuration, firewall rules, switching over without locking yourself out, and managing devices."
date: 2027-01-01
tags: ["posts", "linux", "security", "wireguard", "guide"]
---

If you are the only one who logs in to your server, SSH doesn't need to be reachable by the whole internet. [WireGuard](https://www.wireguard.com/) is a small VPN built into the Linux kernel. You connect to it first, and SSH is available only through the tunnel.

WireGuard still needs one open UDP port, but that port is hard to find. It [doesn't respond](https://www.wireguard.com/protocol/) to clients it doesn't recognize, so a scanner gets no answer.

This guide goes with [Your Server Is Only as Secure as Your Desktop](/linux-server-security-and-wayland/), which covers the rest of the server and the laptop you connect from. It assumes a server with systemd, and ufw enabled with incoming traffic denied by default.

---

## Create the Keys

Every device has its own key pair. The private key stays on the device, and the other side only needs the public key.

Install `wireguard-tools` on the server and on your laptop, then run this on each:

```bash
umask 077
wg genkey | tee privatekey | wg pubkey > publickey
```

The `umask` makes the files readable only by you. Once you have copied the private key into the configuration below, delete the `privatekey` file.

---

## Configure Both Sides

On the server, create `/etc/wireguard/wg0.conf`:

```ini
[Interface]
Address = 10.8.0.1/24
ListenPort = 51820
PrivateKey = <server private key>

[Peer]
# laptop
PublicKey = <laptop public key>
AllowedIPs = 10.8.0.2/32
```

On your laptop, create the same file with the roles swapped:

```ini
[Interface]
Address = 10.8.0.2/24
PrivateKey = <laptop private key>

[Peer]
# server
PublicKey = <server public key>
Endpoint = <server public IP>:51820
AllowedIPs = 10.8.0.1/32
```

`AllowedIPs` does two jobs: it decides which traffic is sent to a peer, and which addresses that peer may use. On the laptop, only traffic for `10.8.0.1` goes through the tunnel, and the rest of your browsing is unaffected.

The files contain private keys, so restrict them on both machines:

```bash
sudo chmod 600 /etc/wireguard/wg0.conf
```

---

## Start the Tunnel

On the server, allow WireGuard from anywhere, and SSH from inside the tunnel:

```bash
sudo ufw allow 51820/udp
sudo ufw allow in on wg0 to any port 22 proto tcp
```

If your hosting provider has its own firewall, open UDP port 51820 there too. Then start the tunnel on both machines:

```bash
sudo systemctl enable --now wg-quick@wg0
```

Now connect through it from your laptop:

```bash
ssh you@10.8.0.1
```

SSH may ask you to confirm the host key, because it hasn't seen this address before. You can compare the fingerprint with the one on the server:

```bash
ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
```

### If It Doesn't Connect

Run `sudo wg show` on both sides and look for `latest handshake`. If there is none, the two machines haven't reached each other. Check the public keys, the endpoint address, and both firewalls. WireGuard won't tell you which one is wrong, because its silence applies to you as well.

If there is a handshake but SSH fails, the tunnel works. Look at `AllowedIPs` and the SSH firewall rule instead.

---

## Close the Public Port

> **Before you do this:** Make sure you can reach the server another way, such as your hosting provider's web console. If the tunnel breaks, SSH goes with it.

Reboot the server and check that you can still log in through the tunnel. Then remove the public rule:

```bash
sudo ufw delete allow 22/tcp
sudo ufw status
```

If you allowed SSH with a different rule, such as `OpenSSH`, delete that one too, and close port 22 in your provider's firewall. From your laptop, `ssh you@<server public IP>` should now time out.

---

## Add and Remove Devices

Give each device its own key and address. For a second laptop, add another block to the server's configuration:

```ini
[Peer]
# second laptop
PublicKey = <second laptop public key>
AllowedIPs = 10.8.0.3/32
```

To remove a lost device, delete its block. Either way, apply the change without interrupting the other connections:

```bash
sudo systemctl reload wg-quick@wg0
```

Don't share one key between devices. You couldn't remove one without cutting off the other.

---

## What It Doesn't Protect

* **A compromised laptop.** The WireGuard key is a file on your laptop, so whoever takes over the laptop can get into the tunnel too. Keep your SSH settings strict, and your SSH key [on a hardware token](/linux-server-security-and-wayland/#keep-the-key-out-of-reach).
* **Your other services.** A website on port 443 is as public as before.
* **Your laptop from the server.** The tunnel works in both directions. If the server is compromised, it can try to connect to services on your laptop, so your laptop should deny incoming connections as well.

---

## Should You Use Tailscale Instead?

[Tailscale](https://tailscale.com/) is built on WireGuard and does most of the work in this guide for you. You install it on each device and log in, and it exchanges the keys and finds a route between them. The traffic is still encrypted from one device to the other.

It has real advantages:

* **You usually don't need an open port.** It [works behind most firewalls and home routers](https://tailscale.com/kb/1082/firewall-ports). If a direct connection isn't possible, it falls back to a relay that [can't decrypt your traffic](https://tailscale.com/kb/1232/derp-servers).
* **Devices are easier to manage.** You can remove a lost laptop from a web page instead of editing the server's configuration.

In return, you trust more than your own two machines:

* **Tailscale tells your devices which keys to accept.** If its servers were compromised, an attacker could try to add a device to your network. [Tailnet Lock](https://tailscale.com/kb/1226/tailnet-lock) prevents this by requiring one of your own devices to sign each new one, but it is off by default.
* **The account you log in with becomes a way in.** Protect it with a hardware token, like your SSH key.

Two defaults are worth changing. All your devices [can reach each other](https://tailscale.com/kb/1018/acls) until you write access rules. And keys [expire after 180 days](https://tailscale.com/kb/1028/key-expiry), so turn expiry off for the server, or you may find yourself locked out.

If you would rather not depend on a company, [Headscale](https://github.com/juanfont/headscale) is an open-source version of the coordination server that you host yourself. Then it is yours to secure and keep running.

For one server with a public IP address and a laptop or two, plain WireGuard is enough and involves nobody else. With more devices, machines behind home routers, or a small team, Tailscale is probably worth the trade. Either way, keep your SSH settings strict.

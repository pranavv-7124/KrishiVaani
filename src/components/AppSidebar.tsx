import { useState } from "react";
import { 
  MessageSquare, 
  History, 
  Users, 
  FileText, 
  Settings, 
  HelpCircle,
  Home,
  Sprout,
  CloudSun,
  Store,
  Crown
} from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";

const AppSidebar = () => {
  const { state } = useSidebar();
  const location = useLocation();
  const currentPath = location.pathname;
  const collapsed = state === "collapsed";

  const mainItems = [
    { title: "Home", url: "/", icon: Home },
    { title: "Chat with KrishiVaani", url: "/chat", icon: MessageSquare },
    { title: "Weather", url: "/weather", icon: CloudSun },
    { title: "Chat History", url: "/history", icon: History, badge: "12" },
  ];

  const subscriptionItems = [
    { title: "Premium Plans", url: "/subscription", icon: Crown, badge: "New" },
  ];

  const resourceItems = [
    { title: "Government Schemes", url: "/schemes", icon: FileText, badge: "New" },
    { title: "Agriculture Officers", url: "/officers", icon: Users },
    { title: "Crop Marketplace", url: "/marketplace", icon: Store, badge: "Hot" },
    { title: "Crop Guidance", url: "/crops", icon: Sprout },
  ];

  const supportItems = [
    { title: "Help & Support", url: "/help", icon: HelpCircle },
    { title: "Settings", url: "/settings", icon: Settings },
  ];

  const isActive = (path: string) => currentPath === path;
  const getNavCls = ({ isActive }: { isActive: boolean }) =>
    isActive ? "bg-primary/10 text-primary font-medium border-r-2 border-primary" : "hover:bg-muted/50 text-muted-foreground hover:text-foreground";

  return (
    <Sidebar
      className={`${collapsed ? "w-16" : "w-64"} transition-all duration-300 border-r border-border shadow-soft`}
      collapsible="icon"
    >
      <SidebarContent className="gradient-earth">
        {/* Logo Section */}
        <div className="p-4 border-b border-border/50">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full gradient-crop flex items-center justify-center shadow-crop">
              <Sprout className="h-5 w-5 text-primary-foreground" />
            </div>
            {!collapsed && (
              <div>
                <h2 className="font-bold text-primary text-lg">KrishiVaani</h2>
                <p className="text-xs text-muted-foreground">Your Farm Assistant</p>
              </div>
            )}
          </div>
        </div>

        {/* Main Navigation */}
        <SidebarGroup>
          <SidebarGroupLabel className={collapsed ? "sr-only" : ""}>
            Main
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink 
                      to={item.url} 
                      end 
                      className={({ isActive }) => `flex items-center gap-3 p-3 rounded-lg transition-smooth ${getNavCls({ isActive })}`}
                    >
                      <item.icon className="h-5 w-5" />
                      {!collapsed && (
                        <>
                          <span className="flex-1">{item.title}</span>
                          {item.badge && (
                            <Badge variant="secondary" className="text-xs">
                              {item.badge}
                            </Badge>
                          )}
                        </>
                      )}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Resources */}
        <SidebarGroup>
          <SidebarGroupLabel className={collapsed ? "sr-only" : ""}>
            Resources
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {resourceItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink 
                      to={item.url} 
                      end 
                      className={({ isActive }) => `flex items-center gap-3 p-3 rounded-lg transition-smooth ${getNavCls({ isActive })}`}
                    >
                      <item.icon className="h-5 w-5" />
                      {!collapsed && (
                        <>
                          <span className="flex-1">{item.title}</span>
                          {item.badge && (
                            <Badge 
                              variant={item.badge === "New" || item.badge === "Hot" ? "default" : "secondary"} 
                              className={`text-xs ${
                                item.badge === "New" ? "bg-crop-gold text-primary" : 
                                item.badge === "Hot" ? "bg-red-500 text-white" : ""
                              }`}
                            >
                              {item.badge}
                            </Badge>
                          )}
                        </>
                      )}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Subscription */}
        <SidebarGroup>
          <SidebarGroupLabel className={collapsed ? "sr-only" : ""}>
            Subscription
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {subscriptionItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink 
                      to={item.url} 
                      end 
                      className={({ isActive }) => `flex items-center gap-3 p-3 rounded-lg transition-smooth ${getNavCls({ isActive })}`}
                    >
                      <item.icon className="h-5 w-5" />
                      {!collapsed && (
                        <>
                          <span className="flex-1">{item.title}</span>
                          {item.badge && (
                            <Badge 
                              variant="default"
                              className="text-xs bg-crop-gold text-primary"
                            >
                              {item.badge}
                            </Badge>
                          )}
                        </>
                      )}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Support */}
        <SidebarGroup>
          <SidebarGroupLabel className={collapsed ? "sr-only" : ""}>
            Support
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {supportItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink 
                      to={item.url} 
                      end 
                      className={({ isActive }) => `flex items-center gap-3 p-3 rounded-lg transition-smooth ${getNavCls({ isActive })}`}
                    >
                      <item.icon className="h-5 w-5" />
                      {!collapsed && <span className="flex-1">{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Quick Stats */}
        {!collapsed && (
          <div className="mt-auto p-4 border-t border-border/50">
            <div className="bg-background/50 rounded-lg p-3">
              <h4 className="text-sm font-medium text-primary mb-2">Your Stats</h4>
              <div className="space-y-1 text-xs text-muted-foreground">
                <div className="flex justify-between">
                  <span>Questions Asked</span>
                  <span className="font-medium text-foreground">127</span>
                </div>
                <div className="flex justify-between">
                  <span>Crops Monitored</span>
                  <span className="font-medium text-foreground">5</span>
                </div>
                <div className="flex justify-between">
                  <span>Success Rate</span>
                  <span className="font-medium text-success">98%</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </SidebarContent>
    </Sidebar>
  );
};

export default AppSidebar;
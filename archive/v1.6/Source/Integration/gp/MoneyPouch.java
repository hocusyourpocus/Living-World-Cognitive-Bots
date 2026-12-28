package core.game.system;

import core.game.container.Container;
import core.game.container.impl.BankContainer;
import core.game.container.impl.InventoryListener;
import core.game.ge.*;
import core.game.node.entity.player.Player;
import core.game.node.entity.player.link.request.trade.TradeModule;
import core.game.node.item.Item;
import core.game.world.repository.Repository;
import kotlin.jvm.functions.Function4;
import kotlin.Unit;
import org.json.simple.JSONObject;
import org.json.simple.JSONArray;
import org.json.simple.parser.JSONParser;
import java.math.BigDecimal;
import java.sql.*;
import java.util.*;
import java.util.concurrent.TimeUnit;

/** Existing 27-series ABI is a physical-stack/individual-price boundary only.
 * The money-pouch27 save attribute is the sole human purse. The 1.3 worker's
 * cash is the sole resident purse. Trade slots and exchange rows hold reserves. */
@SuppressWarnings({"unchecked","rawtypes"})
public final class MoneyPouch {
    public static volatile Function4 handler;
    public static final long MAX=100_000_000_000_000L;
    private static final int PHYSICAL=Integer.MAX_VALUE;
    private static final String RAW="money-pouch27", BOT="lw16-purse", CHALLENGE="lw16-gp-request";
    private static final ThreadLocal<Player> internal=new ThreadLocal<>();
    private MoneyPouch(){}
    private static Object bridge(Player p,String key,Object label){
        Function4 fn=handler;return fn==null?null:fn.invoke(p,key,0,label);
    }
    private static boolean permitted(Player p,String key){
        Object r=bridge(p,key,null);return r instanceof Number&&((Number)r).intValue()==1;
    }
    private static long valid(long value){
        if(value<0||value>MAX)throw new IllegalArgumentException("GP out of bounds");
        return value;
    }
    private static long plus(long a,long b){return valid(Math.addExact(valid(a),b));}
    public static long parse(String raw){
        if(raw==null||!raw.matches("0|[1-9][0-9]{0,14}"))throw new IllegalArgumentException("Invalid GP");
        return valid(Long.parseLong(raw));
    }
    private static long jsInteger(Object n){
        if(!(n instanceof Number))throw new IllegalArgumentException("Missing balance");
        return valid(new BigDecimal(n.toString()).longValueExact());
    }
    public static long checkedCash(Object balance,Object delta){
        if(!(delta instanceof Number))throw new IllegalArgumentException("Invalid GP adjustment");
        return plus(jsInteger(balance),new BigDecimal(delta.toString()).longValueExact());
    }
    private static int narrow(long n){return n<=0?0:(int)Math.min(PHYSICAL,n);}
    public static String format(long n){return String.format(Locale.ROOT,"%,d",valid(n));}
    public static synchronized String snapshot(Player p){
        Object s=p.getAttribute(RAW);return s==null?"":s.toString();
    }
    private static JSONObject read(String raw){
        JSONObject o;
        if(raw.isEmpty()){
            o=new JSONObject();o.put("v",1L);o.put("gp",0L);o.put("collect",true);o.put("log",new JSONArray());
        }else{
            try{o=(JSONObject)new JSONParser().parse(raw);}
            catch(Exception e){throw new IllegalArgumentException("Unreadable pouch");}
            if(o==null||!Long.valueOf(1L).equals(o.get("v"))||!(o.get("gp") instanceof Long)
                ||!(o.get("collect") instanceof Boolean)||!(o.get("log") instanceof JSONArray))
                throw new IllegalArgumentException("Unrecognized pouch schema");
            valid((Long)o.get("gp"));
        }
        return o;
    }
    private static void store(Player p,String raw){
        if(raw.isEmpty())p.removeAttribute(RAW);else p.setAttribute("/save:"+RAW,raw);
    }
    public static synchronized void restore(Player p,String raw){
        // Only trusted rollback code calls this method.
        long gp=(Long)read(raw).get("gp");
        if(gp>MAX-PHYSICAL*12L)valid(Math.addExact(gp,other(p)));
        store(p,raw);
    }
    public static synchronized void open(Player p){bridge(p,"open",null);}
    public static synchronized boolean auto(Player p){return permitted(p,"auto");}
    public static synchronized boolean enabled(Player p){return permitted(p,"enabled");}
    public static synchronized boolean toggle(Player p){return permitted(p,"toggle");}
    public static void linkBot(Player p,Object row){
        if(p!=null&&p.isArtificial()&&row instanceof Map){
            Map w=(Map)row;
            if(!String.valueOf(w.get("name")).equalsIgnoreCase(p.getUsername()))return;
            jsInteger(w.get("cash"));
            p.setAttribute(BOT,w);
        }
    }
    private static Map resident(Player p){
        if(!p.isArtificial())return null;
        Object row=p.getAttribute(BOT);
        if(!(row instanceof Map))return null;
        Map w=(Map)row;
        if(!String.valueOf(w.get("name")).equalsIgnoreCase(p.getUsername()))throw new IllegalStateException("Resident mismatch");
        return w;
    }
    private static long purse(Player p){
        Map row=resident(p);
        return row==null?(Long)read(snapshot(p)).get("gp"):jsInteger(row.get("cash"));
    }
    private static long money(Container c){
        if(c==null)return 0;
        long sum=0;
        for(Item coin:c.toArray())if(coin!=null&&coin.getId()==995)sum=plus(sum,valid(coin.getAmount()));
        return sum;
    }
    private static long tradeHeld(Player p){
        TradeModule x=p.getExtension(TradeModule.class);
        return x==null||x.getStage()>1?0:money(x.getContainer());
    }
    public static long held(GrandExchangeOffer o){
        if(o==null||o.isBot()||o.getOfferState()==OfferState.REMOVED||o.getOfferState()==OfferState.PENDING)return 0;
        long total=0;
        if(!o.getSell()&&o.isActive()){
            long left=valid(Math.subtractExact((long)o.getAmount(),o.getCompletedAmount()));
            total=valid(Math.multiplyExact(left,valid(o.getOfferedValue())));
        }
        for(Item i:o.getWithdraw())if(i!=null&&i.getId()==995)total=plus(total,valid(i.getAmount()));
        return total;
    }
    private static long ge(Player p){
        if(p.isArtificial())return 0;
        int uid=p.getDetails().getUid();
        if(GEDB.db==null){
            GrandExchangeRecords rec=p.getExtension(GrandExchangeRecords.class);
            if(rec!=null)for(Object row:rec.getOfferRecords())if(row!=null)throw new IllegalStateException("GE offline");
            return 0;
        }
        long[] amount={-1};
        GEDB.run(c->{
            long n=0;
            try(PreparedStatement s=c.prepareStatement("SELECT * FROM player_offers WHERE player_uid=? AND offer_state<>?")){
                s.setInt(1,uid);s.setInt(2,OfferState.REMOVED.ordinal());
                try(ResultSet rs=s.executeQuery()){
                    while(rs.next()){
                        GrandExchangeOffer o=GrandExchangeOffer.Companion.fromQuery(rs);
                        if(o==null||o.getPlayerUID()!=uid)throw new IllegalArgumentException("GE owner");
                        n=plus(n,held(o));
                    }
                }
                amount[0]=plus(n,outstanding(c,p));
            }catch(SQLException|RuntimeException ignored){amount[0]=-1;}
            return Unit.INSTANCE;
        });
        return valid(amount[0]);
    }
    private static long other(Player p){
        long total=plus(money(p.getInventory()),money(p.getBank()));
        total=plus(total,tradeHeld(p));
        Map row=resident(p);
        if(row!=null&&row.get("home6") instanceof Map){
            Object vault=((Map)row.get("home6")).get("bank");
            if(vault instanceof Number)total=plus(total,jsInteger(vault));
        }
        return plus(total,ge(p));
    }
    private static long owned(Player p){return plus(purse(p),other(p));}
    public static synchronized long balanceLong(Player p){try{return purse(p);}catch(RuntimeException e){return -1;}}
    public static synchronized long ownedLong(Player p){try{return owned(p);}catch(RuntimeException e){return -1;}}
    public static synchronized long availableLong(Player p){
        try{return plus(money(p.getInventory()),resident(p)!=null||enabled(p)?purse(p):0);}
        catch(RuntimeException e){return 0;}
    }
    private static long headroom(Player p){return MAX-owned(p);}
    private static long slots(Player p){return Math.max(0,p.getInventory().getMaximumAdd(new Item(995,1)));}
    public static synchronized long roomLong(Player p){
        try{return Math.min(headroom(p),resident(p)!=null||auto(p)?MAX:slots(p));}catch(RuntimeException e){return 0;}
    }
    public static synchronized int balance(Player p){return narrow(balanceLong(p));}
    public static synchronized int available(Player p){
        // Legacy AI activities convert just their shortfall to loose coins before calling native shops.
        return p.isArtificial()?narrow(money(p.getInventory())):narrow(availableLong(p));
    }
    public static synchronized int room(Player p){
        try{return narrow(Math.min(headroom(p),!p.isArtificial()&&auto(p)?MAX:slots(p)));}catch(RuntimeException e){return 0;}
    }
    private static boolean validRequest(long n){return n>0&&n<=MAX;}
    private static boolean change(Player p,long delta,long loose,String why,long release){
        if(p==null||handler==null)return false;
        Map row=resident(p);
        String raw=snapshot(p);
        JSONObject s=row==null?read(raw):null;
        long prior=row==null?(Long)s.get("gp"):jsInteger(row.get("cash"));
        long after=plus(prior,delta);
        Container inv=p.getInventory();long coins=money(inv);
        if(Math.addExact(coins,loose)<0||Math.addExact(coins,loose)>PHYSICAL||loose>slots(p))return false;
        long net=Math.addExact(delta,loose);
        if(net>release&&net-release>headroom(p))return false;
        String next=null;
        if(delta!=0&&row==null){
            s.put("gp",after);
            JSONArray log=(JSONArray)s.get("log"), entry=new JSONArray();
            String reason=why==null?"Coins":why.replaceAll("[^a-zA-Z0-9 ._-]","");
            entry.add(delta);entry.add(reason.substring(0,Math.min(32,reason.length())));entry.add(after);
            log.add(0,entry);while(log.size()>10)log.remove(log.size()-1);
            next=s.toJSONString();
        }
        if(row==null&&!raw.equals(snapshot(p))||row!=null&&prior!=jsInteger(row.get("cash")))return false;
        int at=inv.getSlot(new Item(995,1));Item old=at<0?null:inv.get(at).copy();
        Player before=internal.get();internal.set(p);
        try{
            if(loose!=0){
                Item v=new Item(995,Math.toIntExact(Math.abs(loose)));
                if(!(loose<0?inv.remove(v,false):inv.add(v,false))||money(inv)!=coins+loose)throw new IllegalStateException("Loose GP mismatch");
            }
            if(delta!=0){
                if(row==null)store(p,next);else row.put("cash",after);
                if(purse(p)!=after)throw new IllegalStateException("Purse mismatch");
            }
            if(loose!=0)inv.refresh();
            return true;
        }catch(RuntimeException fault){
            if(row==null)store(p,raw);else row.put("cash",prior);
            if(loose!=0){
                int slot=inv.getSlot(new Item(995,1));
                if(slot>=0&&slot!=at)inv.replace(null,slot,false);
                if(at>=0)inv.replace(old,at,false);inv.refresh();
            }
            return false;
        }finally{if(before==null)internal.remove();else internal.set(before);}
    }
    private static boolean credit(Player p,long n,String why,long release,boolean useResident){
        if(!validRequest(n))return false;
        try{
            boolean toPouch=(useResident&&resident(p)!=null)||auto(p);
            return change(p,toPouch?n:0,toPouch?0:n,why,release);
        }catch(RuntimeException e){return false;}
    }
    private static boolean debit(Player p,long n,String why,boolean useResident){
        if(!validRequest(n))return false;
        try{
            long d=enabled(p)||(useResident&&resident(p)!=null)?Math.min(n,purse(p)):0;
            return change(p,-d,d-n,why,0);
        }catch(RuntimeException e){return false;}
    }
    public static synchronized boolean giveLong(Player p,long n,String why){return credit(p,n,why,0,true);}
    public static synchronized boolean takeLong(Player p,long n,String why){return debit(p,n,why,true);}
    public static synchronized boolean take(Player p,int n,String why){return debit(p,n,why,false);}
    public static synchronized boolean give(Player p,int n,String why){
        if(credit(p,n,why,0,false))return true;
        return defer(p,n,why);
    }
    public static synchronized boolean deposit(Player p,int n){
        try{return n>0&&permitted(p,"manual16")&&change(p,n,-(long)n,"Deposit",0);}
        catch(RuntimeException e){return false;}
    }
    public static synchronized boolean withdraw(Player p,int n){
        try{return n>0&&permitted(p,"manual16")&&change(p,-(long)n,n,"Withdrawal",0);}
        catch(RuntimeException e){return false;}
    }

    // A deferred award is a claim against its issuing source, not owned GP.
    // Bounded per-source counters belong to the same save as the redeeming actor.
    private static boolean defer(Player p,int n,String why){
        if(p==null||handler==null||n<1||why==null||!why.matches("Quest|Activity|Reward|Random event|Barrows"))return false;
        try{
            Map row=resident(p);
            if(p.isArtificial()&&row==null)return false;
            Map account=row==null?read(snapshot(p)):row;
            String key="due16-"+why.replace(' ','-');
            long prior=account.containsKey(key)?jsInteger(account.get(key)):0;
            long next=plus(prior,n);
            account.put(key,next);
            if(row==null)store(p,((JSONObject)account).toJSONString());
            if(!p.isArtificial())p.sendMessage("No coin space. Your "+why+" award is pending. Use ::claimcoins when space is available.");
            return true;
        }catch(RuntimeException e){return false;}
    }
    public static synchronized long claimDue(Player p){
        try{
            Map row=resident(p);
            if(row==null&&(!permitted(p,"manual16")||p.isArtificial()))return 0;
            long room=headroom(p);
            Map account=row==null?read(snapshot(p)):row;
            long original=purse(p),paid=0;
            for(String k:new String[]{"Quest","Activity","Reward","Random-event","Barrows"}){
                String key="due16-"+k;
                if(!account.containsKey(key))continue;
                long due=jsInteger(account.get(key));if(due==0||due>room-paid)continue;
                paid=plus(paid,due);account.remove(key);
            }
            if(paid>0){
                if(row==null){account.put("gp",plus(original,paid));store(p,((JSONObject)account).toJSONString());}
                else row.put("cash",plus(original,paid));
            }
            return paid;
        }catch(RuntimeException e){return 0;}
    }
    // Every signed action belongs to a single session. The request nonce is
    // not a password. Permission, immutable snapshot and ownership are checked
    // again here even after a valid client-side confirmation.
    private static final class Request{
        final String nonce,raw;final long gp,loose,owned,started; final Object session;
        Request(Player p,String n,long v,long all){
            nonce=n;gp=v;owned=all;raw=snapshot(p);loose=money(p.getInventory());
            session=p.getDetails().getSession();started=System.nanoTime();
        }
        boolean same(Player p,String n,long expected){
            return session!=null&&session==p.getDetails().getSession()&&n.equals(nonce)&&gp==expected&&gp==purse(p)&&
                owned==owned(p)&&loose==money(p.getInventory())&&raw.equals(snapshot(p))&&
                System.nanoTime()-started<TimeUnit.SECONDS.toNanos(60);
        }
    }
    private static String packet(String nonce,String state,long gp,long owned){
        return "LW16|P|"+gp+"|"+owned+"|"+state+"|"+nonce;
    }
    public static synchronized String process(Player p,String[] a){
        if(p==null||p.isArtificial()||!p.isActive())return "";
        Object r=p.getAttribute(CHALLENGE);p.removeAttribute(CHALLENGE);
        if(a==null||a.length<2||a[1]==null||!a[1].matches("[0-9]{8}"))return "";
        String nonce=a[1];
        try{
            if(handler==null)return packet(nonce,"OFF",-1,-1);
            if(!p.getBankPinManager().isUnlocked())return packet(nonce,"PIN",-1,-1);
            if(!permitted(p,"manual16"))return packet(nonce,"LOCK",-1,-1);
            long gp=purse(p),total=owned(p);
            if(a.length==2){
                p.setAttribute(CHALLENGE,new Request(p,nonce,gp,total));
                return packet(nonce,"OK",gp,total);
            }
            if(a.length!=5||!(r instanceof Request)||!((Request)r).same(p,nonce,parse(a[4])))
                return packet(nonce,"LOCK",-1,-1);
            long n=parse(a[3]);
            boolean ok=n>0&&n<=PHYSICAL&&("deposit".equals(a[2])?deposit(p,(int)n):"withdraw".equals(a[2])&&withdraw(p,(int)n));
            if(!ok)p.sendMessage("No coins moved. Check the amount, pouch balance and inventory space.");
            return packet(nonce,"OK",purse(p),owned(p));
        }catch(RuntimeException e){return packet(nonce,"OFF",-1,-1);}
    }
    public static synchronized void command(Player p,String[] args){
        String msg=process(p,args);
        if(!msg.isEmpty())p.sendMessage(msg);
    }
    public static synchronized void claims(Player p){
        if(!permitted(p,"manual16"))return;
        long settled=resumeCollection(p),reward=claimDue(p);
        p.sendMessage("Recovered "+format(settled)+" GE coins and "+format(reward)+" deferred reward coins.");
    }
    public static synchronized boolean canReceive(Player p,long n){
        if(!validRequest(n))return false;
        try{return n<=headroom(p);}catch(RuntimeException e){return false;}
    }
    public static synchronized long saleRoom(GrandExchangeOffer o){
        try{
            if(o.isBot())return PHYSICAL;
            Player seller=owner(o);if(seller==null)return 0;
            return headroom(seller);
        }catch(RuntimeException e){return 0;}
    }
    private static Player owner(GrandExchangeOffer o){
        Player p=Repository.INSTANCE.getUid_map().get(o.getPlayerUID());
        if(p==null)p=o.getPlayer();
        if(p==null||!p.isActive()||p.isArtificial()||p.getDetails().getUid()!=o.getPlayerUID())return null;
        return p;
    }
    private static boolean current(GrandExchangeOffer o){
        if(o.isBot())return true;
        if(o.getUid()<=0)return false;
        boolean[] ok={false};
        GEDB.run(c->{
            try(PreparedStatement s=c.prepareStatement("SELECT * FROM player_offers WHERE uid=? AND player_uid=?")){
                s.setLong(1,o.getUid());s.setInt(2,o.getPlayerUID());
                try(ResultSet r=s.executeQuery()){
                    if(r.next()){
                        GrandExchangeOffer q=GrandExchangeOffer.Companion.fromQuery(r);
                        ok[0]=q.getCompletedAmount()==o.getCompletedAmount()&&q.getItemID()==o.getItemID()
                            &&q.getSell()==o.getSell()&&q.getOfferState()==o.getOfferState()&&q.getAmount()==o.getAmount()
                            &&q.getOfferedValue()==o.getOfferedValue()&&q.getTotalCoinExchange()==o.getTotalCoinExchange()
                            &&encoded(q).equals(encoded(o));
                    }
                }
            }catch(SQLException|RuntimeException ignored){ok[0]=false;}
            return Unit.INSTANCE;
        });
        return ok[0];
    }
    // Native offer unit prices, physical collections and order totals are
    // intentionally bounded by their packet/loose-stack limits.
    public static synchronized boolean exchange(GrandExchangeOffer a,GrandExchangeOffer b){
        try{
            if(a==null||b==null||a.getSell()==b.getSell()||a.getItemID()<=0||a.getItemID()==995||
                a.getItemID()!=b.getItemID()||!a.isActive()||!b.isActive())return false;
            GrandExchangeOffer sale=a.getSell()?a:b,buy=a.getSell()?b:a;
            int ask=sale.getOfferedValue(),bid=buy.getOfferedValue();
            if(ask<=0||bid<ask||!current(sale)||!current(buy))return false;
            if(!sale.isBot()&&!buy.isBot()&&sale.getPlayerUID()==buy.getPlayerUID())return false;
            long count=Math.min(sale.getAmount()-sale.getCompletedAmount(),buy.getAmount()-buy.getCompletedAmount());
            long gp=Math.multiplyExact(count,(long)(sale.getTimeStamp()>buy.getTimeStamp()?bid:ask));
            long refund=Math.subtractExact(Math.multiplyExact(count,(long)bid),gp);
            if(count<=0||gp<1||gp>PHYSICAL||refund<0||refund>PHYSICAL||saleRoom(sale)<gp)return false;
            for(GrandExchangeOffer o:new GrandExchangeOffer[]{sale,buy}){
                if(o.getCompletedAmount()<0||o.getTotalCoinExchange()<0||gp+o.getTotalCoinExchange()>PHYSICAL)return false;
                for(Item i:o.getWithdraw()){
                    if(i!=null&&(i.getAmount()<0||i.getAmount()+(i.getId()==995?(o==sale?gp:refund):count)>PHYSICAL))return false;
                }
            }
            return true;
        }catch(RuntimeException e){return false;}
    }
    private static String encoded(GrandExchangeOffer o){
        try{
            java.lang.reflect.Method f=GrandExchangeOffer.class.getDeclaredMethod("encodeWithdraw");
            f.setAccessible(true);return (String)f.invoke(o);
        }catch(ReflectiveOperationException e){throw new IllegalStateException(e);}
    }
    public static synchronized boolean safeAbort(Player p,GrandExchangeOffer o){
        try{
            if(o==null||o.isBot()||!o.isActive()||!current(o)||!p.isActive()||p.getDetails().getUid()!=o.getPlayerUID())return false;
            if(o.getAmountLeft()<=0||o.getOfferedValue()<1)return false;
            return o.getSell()||held(o)<=PHYSICAL;
        }catch(RuntimeException e){return false;}
    }
    public static synchronized boolean trade(TradeModule x){
        try{
            if(x==null||!x.isAccepted())return true;
            Player p=x.getPlayer(),q=x.getTarget();
            if(q==null||p==null||q==p)return false;
            TradeModule y=q.getExtension(TradeModule.class);
            if(y==null||y.getTarget()!=p||y.getPlayer()!=q||x!=p.getExtension(TradeModule.class))return false;
            if(!y.isAccepted())return true;
            long a=money(x.getContainer()),b=money(y.getContainer());
            if(a==0&&b==0)return true;
            boolean ok=x.getStage()==y.getStage()&&x.getStage()<=1&&p.isActive()&&q.isActive()&&
                money(p.getInventory())+b<=PHYSICAL&&money(q.getInventory())+a<=PHYSICAL&&
                p.getInventory().hasSpaceFor(y.getContainer())&&q.getInventory().hasSpaceFor(x.getContainer())
                &&owned(p)-a+b<=MAX&&owned(q)-b+a<=MAX;
            if(!ok){
                x.setAccepted(false,true);y.setAccepted(false,true);
                if(p.isActive())p.sendMessage("Trade paused. Verify coin limits and space.");
                if(q.isActive())q.sendMessage("Trade paused. Verify coin limits and space.");
            }
            return ok;
        }catch(RuntimeException e){return false;}
    }
    public static boolean addAllowed(Container c,Item i){
        if(i==null||i.getId()!=995)return true;
        if(i.getAmount()<=0)return false;
        try{
            Player p;
            if(c instanceof BankContainer){
                java.lang.reflect.Field f=BankContainer.class.getDeclaredField("player");f.setAccessible(true);p=(Player)f.get(c);
            }else p=InventoryListener.svc27Owner(c);
            if(p==null)return true;
            if(money(c)+i.getAmount()>PHYSICAL)return false;
            if(p==internal.get())return true;
            long release=0;
            TradeModule x=p.getExtension(TradeModule.class);
            if(x!=null&&c==p.getInventory()){
                TradeModule y=x.getTarget()==null?null:x.getTarget().getExtension(TradeModule.class);
                if(x.isRetained()||x.getStage()==1&&x.isAccepted()&&y!=null&&y.getTarget()==p&&y.isAccepted())
                    release=tradeHeld(p);
            }
            return i.getAmount()<=headroom(p)+release;
        }catch(ReflectiveOperationException|RuntimeException e){return false;}
    }

    // One cumulative, per-owner collection receipt. Updating withdraw_items
    // and incrementing this receipt use one SQLite transaction. A crash before
    // the player file is saved leaves the delta payable via ::claimcoins.
    private static final String NOTES="lw16_ge_receipts";
    private static java.math.BigInteger noted(Connection c,int uid)throws SQLException{
        try(Statement s=c.createStatement();ResultSet r=s.executeQuery("SELECT 1 FROM sqlite_master WHERE type='table' AND name='"+NOTES+"'")){
            if(!r.next())return java.math.BigInteger.ZERO;
        }
        try(PreparedStatement s=c.prepareStatement("SELECT credit FROM "+NOTES+" WHERE player_uid=?")){
            s.setInt(1,uid);
            try(ResultSet rs=s.executeQuery()){
                if(!rs.next())return java.math.BigInteger.ZERO;
                String t=rs.getString(1);if(!t.matches("0|[1-9][0-9]{0,49}"))throw new SQLException("Broken receipt");
                return new java.math.BigInteger(t);
            }
        }
    }
    private static java.math.BigInteger acknowledged(Player p){
        Object paid=read(snapshot(p)).get("ge16");
        if(paid==null)return java.math.BigInteger.ZERO;
        if(!(paid instanceof String)||!paid.toString().matches("0|[1-9][0-9]{0,49}"))throw new IllegalStateException("Unknown receipt");
        return new java.math.BigInteger((String)paid);
    }
    private static long outstanding(Connection c,Player p)throws SQLException{
        return valid(noted(c,p.getDetails().getUid()).subtract(acknowledged(p)).longValueExact());
    }
    public static synchronized long resumeCollection(Player p){
        if(p==null||p.isArtificial()||GEDB.db==null||!permitted(p,"manual16"))return 0;
        try{
            long[] pending={-1};
            GEDB.run(c->{try{pending[0]=outstanding(c,p);}catch(SQLException|RuntimeException ignored){}
                return Unit.INSTANCE;});
            long n=pending[0];if(n<=0)return 0;
            if(owned(p)>MAX)return 0;
            java.math.BigInteger now=acknowledged(p).add(java.math.BigInteger.valueOf(n));
            if(!credit(p,n,"GE collection",n,false))return 0;
            JSONObject row=read(snapshot(p));row.put("ge16",now.toString());store(p,row.toJSONString());
            return n;
        }catch(RuntimeException e){return 0;}
    }
    public static synchronized boolean claim(Player p,Item i,GrandExchangeOffer o){
        if(i==null||i.getId()!=995||i.getAmount()<=0||p==null||!p.isActive()||p.isArtificial()||
            o==null||o.isBot()||o.getPlayerUID()!=p.getDetails().getUid()||!permitted(p,"manual16"))return false;
        try{
            int n=i.getAmount();
            if(!current(o)||!auto(p)&&n>slots(p)||owned(p)>MAX)return false;
            int at=-1;
            for(int k=0;k<o.getWithdraw().length;k++)if(o.getWithdraw()[k]==i)at=k;
            if(at<0)return false;
            String before=encoded(o),after;
            o.getWithdraw()[at]=null;
            try{after=encoded(o);}finally{o.getWithdraw()[at]=i;}
            boolean closed=!o.isActive();
            for(Item other:o.getWithdraw())if(other!=null&&other!=i)closed=false;
            int next=closed?OfferState.REMOVED.ordinal():o.getOfferState().ordinal();
            boolean[] durable={false};
            GEDB.run(c->{
                Savepoint point=null;boolean full=false;
                try{
                    full=c.getAutoCommit();
                    if(full)c.setAutoCommit(false);else point=c.setSavepoint();
                    int uid=p.getDetails().getUid();
                    if(outstanding(c,p)!=0)throw new SQLException("Collect prior receipt first");
                    java.math.BigInteger amount=noted(c,uid).add(java.math.BigInteger.valueOf(n));
                    try(Statement s=c.createStatement()){
                        s.executeUpdate("CREATE TABLE IF NOT EXISTS "+NOTES+" (player_uid INTEGER PRIMARY KEY,credit TEXT NOT NULL,last_offer INTEGER NOT NULL)");
                    }
                    try(PreparedStatement s=c.prepareStatement("UPDATE player_offers SET withdraw_items=?,offer_state=? WHERE uid=? AND player_uid=? AND withdraw_items=? AND offer_state=? AND amount_complete=?")){
                        s.setString(1,after);s.setInt(2,next);s.setLong(3,o.getUid());s.setInt(4,uid);s.setString(5,before);
                        s.setInt(6,o.getOfferState().ordinal());s.setInt(7,o.getCompletedAmount());
                        if(s.executeUpdate()!=1)throw new SQLException("Stale claim");
                    }
                    try(PreparedStatement s=c.prepareStatement("INSERT OR REPLACE INTO "+NOTES+" (player_uid,credit,last_offer) VALUES(?,?,?)")){
                        s.setInt(1,uid);s.setString(2,amount.toString());s.setLong(3,o.getUid());
                        if(s.executeUpdate()!=1)throw new SQLException("No receipt");
                    }
                    if(full)c.commit();else c.releaseSavepoint(point);
                    durable[0]=true;
                }catch(SQLException|RuntimeException e){
                    try{if(full)c.rollback();else if(point!=null)c.rollback(point);}catch(SQLException ignored){}
                }finally{
                    if(full)try{c.setAutoCommit(true);}catch(SQLException ignored){}
                }
                return Unit.INSTANCE;
            });
            if(!durable[0])return false;
            if(resumeCollection(p)!=n)p.sendMessage("GE collection reserved. Use ::claimcoins to finish delivery.");
            return true;
        }catch(RuntimeException e){return false;}
    }
}
